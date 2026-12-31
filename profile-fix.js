// Čuvanje profila, sinhronizacija novčića u sobi i prijem novčića od BOSS-a
setInterval(async () => {
  try {
    const isBoss = (typeof currentUser !== 'undefined' && currentUser && (currentUser.isBoss || currentUser.uid === 'boss_duki')) ||
                   document.body.innerText.includes('CARSKI BOSS');

    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid && !isBoss) {
      const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebaseio.com';
      const res = await fetch(dbBase + '/players/' + currentUser.uid + '/coins.json');
      const dbCoins = await res.json();
      if (dbCoins !== null && dbCoins !== undefined && Number(dbCoins) !== Number(currentUser.coins)) {
        currentUser.coins = Number(dbCoins);
        const invKey = 'nkc_inv_' + currentUser.uid;
        try {
          const inv = JSON.parse(localStorage.getItem(invKey) || 'null');
          if (inv) { inv.coins = Number(dbCoins); localStorage.setItem(invKey, JSON.stringify(inv)); }
        } catch (e) {}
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
