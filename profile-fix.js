// Sinhronizacija novčića, ranga, opomena (crvenih tačkica na vrhu slike) i bana
const NKC_RANK_LABELS = {
  1: "1 - Novajlija", 2: "2 - Napredni", 3: "3 - Zvezda kluba", 4: "4 - Osvajač",
  5: "5 - VIP 1", 6: "6 - VIP 2", 7: "7 - VIP 3", 8: "8 - VIP 4", 9: "9 - VIP 5",
  10: "10 - VIP 6", 11: "11 - VIP 7", 12: "12 - VIP 8", 13: "13 - VIP 9", 14: "14 - VIP 10",
  15: "15 - MODERATOR", 16: "16 - Legendary", 17: "17 - Mistik", 99: "👑 BOSS"
};

const NKC_DB_FIXED = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';

// Pomoćna funkcija koja crta jarko crvene tačkice na vrhu slike (svima vidljivo)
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
  const dotSize = isBig ? '14px' : '11px';
  const topPos = isBig ? '-10px' : '-7px';
  badge.style.cssText = 'position:absolute;top:' + topPos + ';left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:5px;background:rgba(15,5,36,0.95);padding:' + (isBig ? '4px 10px' : '2px 7px') + ';border-radius:999px;border:2px solid #ef4444;box-shadow:0 0 12px rgba(239,68,68,0.9);z-index:30;pointer-events:none;';
  let dotsHtml = '';
  for (let i = 0; i < w; i++) {
    dotsHtml += '<span style="display:inline-block;width:' + dotSize + ';height:' + dotSize + ';border-radius:50%;background:#ef4444;border:1.5px solid #ffffff;box-shadow:0 0 8px #ff0000;"></span>';
  }
  badge.innerHTML = dotsHtml;
};

// Popravka dugmića u Boss Panelu za dodelu i skidanje crvenih tačkica
function bindFixedBossWarnButtons() {
  const btnAdd = document.getElementById('btnBossAddWarn');
  const btnRem = document.getElementById('btnBossRemWarn');
  if (!btnAdd || !btnRem || btnAdd.dataset.nkcFixed === '1') return;
  btnAdd.dataset.nkcFixed = '1';
  btnRem.dataset.nkcFixed = '1';

  async function updateWarnFromBoss(delta) {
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

    // Odmah ažuriraj i stolicu u sobi ako igrač sedi za stolom (da svi odmah vide)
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
      msg.textContent = '🔴 ' + (p.name || 'Igrač') + ' sada ima ' + nextW + '/3 opomena' + (nextW >= 3 ? ' (SPREMAN ZA BAN!)' : '');
    }
  }

  btnAdd.onclick = () => updateWarnFromBoss(1);
  btnRem.onclick = () => updateWarnFromBoss(-1);
}

setInterval(async () => {
  try {
    bindFixedBossWarnButtons();
    const isBoss = (typeof currentUser !== 'undefined' && currentUser && currentUser.email && currentUser.email.toLowerCase() === 'dulecasper@gmail.com');

    // Učitaj sve igrače da bi se crvene tačkice videle na vrhu slike SVAKOM igraču (i u profilu i za stolom)
    const allRes = await fetch(NKC_DB_FIXED + '/players.json');
    const allPlayers = (await allRes.json()) || {};

    // 1. Prikaz tačkica na velikoj slici u profilu (#lobbyFrame) - i kad gledaš svoj i kad gledaš tuđi profil
    const lobbyFrame = document.getElementById('lobbyFrame');
    const viewedUid = (typeof viewedProfileUser !== 'undefined' && viewedProfileUser && viewedProfileUser.uid)
      ? viewedProfileUser.uid
      : (typeof currentUser !== 'undefined' && currentUser ? currentUser.uid : null);
    if (lobbyFrame && viewedUid && allPlayers[viewedUid]) {
      window.renderTopWarnBadge(lobbyFrame, allPlayers[viewedUid].warnings || 0, true);
    }

    // 2. Prikaz tačkica na vrhu slike za stolom u sobi (#screenRoom .seat) za SVE igrače
    if (window.roomSeatsData) {
      document.querySelectorAll('#screenRoom .seat').forEach(seatEl => {
        const idx = seatEl.getAttribute('data-seat');
        const s = window.roomSeatsData[idx];
        const card = seatEl.querySelector('.seat-card');
        if (card && s && s.uid) {
          const wCount = (allPlayers[s.uid] && allPlayers[s.uid].warnings !== undefined)
            ? Number(allPlayers[s.uid].warnings)
            : Number(s.warnings || 0);
          window.renderTopWarnBadge(card, wCount, false);
        }
      });
    }

    // 3. Sinhronizacija trenutnog korisnika (ban, novčići, rang, opomene)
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
