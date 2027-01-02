// Sinhronizacija novčića, ranga, opomena i bana iz baze u realnom vremenu
const NKC_RANK_LABELS = {
  1: "1 - Novajlija", 2: "2 - Napredni", 3: "3 - Zvezda kluba", 4: "4 - Osvajač",
  5: "5 - VIP 1", 6: "6 - VIP 2", 7: "7 - VIP 3", 8: "8 - VIP 4", 9: "9 - VIP 5",
  10: "10 - VIP 6", 11: "11 - VIP 7", 12: "12 - VIP 8", 13: "13 - VIP 9", 14: "14 - VIP 10",
  15: "15 - MODERATOR", 16: "16 - Legendary", 17: "17 - Mistik", 99: "👑 BOSS"
};

setInterval(async () => {
  try {
    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
    const isBoss = (typeof currentUser !== 'undefined' && currentUser && currentUser.email && currentUser.email.toLowerCase() === 'dulecasper@gmail.com');

    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid && !isBoss) {
      // 1. Provera da li je nalog banovan
      const banRes = await fetch(dbBase + '/bannedUsers/' + currentUser.uid + '.json');
      const banData = await banRes.json();
      if (banData && (banData.until === 'permanent' || Number(banData.until) > Date.now())) {
        const untilTxt = banData.until === 'permanent' ? 'TRAJNO' : new Date(Number(banData.until)).toLocaleString('sr-RS');
        document.body.innerHTML = '<div style="position:fixed;inset:0;background:#090d16;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;z-index:999999;"><h1 style="color:#ef4444;font-size:28px;margin-bottom:12px;">🚫 PRISTUP ZABRANJEN</h1><p style="font-size:16px;color:#cbd5e1;">Tvoj nalog je banovan iz kluba.<br>Trajanje bana: <strong>' + untilTxt + '</strong></p></div>';
        return;
      }

      // 2. Učitavanje svežih podataka igrača (novčići, rang, opomene)
      const res = await fetch(dbBase + '/players/' + currentUser.uid + '.json');
      const pData = await res.json();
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
}, 2500);
