// Čuvanje profila bez sukoba sa prodavnicom
setInterval(() => {
  try {
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) {
      const saved = JSON.parse(localStorage.getItem('nkc_saved_user') || '{}');
      localStorage.setItem('nkc_saved_user', JSON.stringify(Object.assign({}, saved, currentUser)));
    }
  } catch (e) {}
}, 2000);
