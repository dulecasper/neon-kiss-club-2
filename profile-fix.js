// Čuvanje profila i sinhronizacija novčića u sobi
setInterval(() => {
  try {
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) {
      const saved = JSON.parse(localStorage.getItem('nkc_saved_user') || '{}');
      localStorage.setItem('nkc_saved_user', JSON.stringify(Object.assign({}, saved, currentUser)));
    }
    const isBoss = (typeof currentUser !== 'undefined' && currentUser && (currentUser.isBoss || currentUser.uid === 'boss_duki')) ||
                   document.body.innerText.includes('CARSKI BOSS');
    const hc = document.getElementById('hudCoins');
    if (hc) {
      if (isBoss) hc.textContent = '∞';
      else if (typeof currentUser !== 'undefined' && currentUser && currentUser.coins !== undefined) {
        hc.textContent = Number(currentUser.coins).toLocaleString('sr-RS');
      }
    }
  } catch (e) {}
}, 1500);
