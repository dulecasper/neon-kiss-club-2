(function() {
  const API_KEY = 'AIzaSyDBVQbHqSXmenr-88bMgjB10dFLBQ-zm78';
  const DB_BASE = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
  const BOSS_EMAIL = 'dulecasper@gmail.com';

  let authMode = 'login';

  function getSavedAccounts() {
    try { return JSON.parse(localStorage.getItem('nkc_fb_accounts') || '[]'); } catch (e) { return []; }
  }

  function saveAccountCard(acc) {
    let list = getSavedAccounts().filter(x => x.email !== acc.email);
    list.unshift(acc);
    localStorage.setItem('nkc_fb_accounts', JSON.stringify(list.slice(0, 4)));
  }

  function buildFacebookAuthScreen() {
    if (document.getElementById('nkc-fb-auth-overlay')) return;
        const oldAuth = document.getElementById('screenAuth') || document.getElementById('screenLogin');
    if (oldAuth) oldAuth.remove();

    

    const overlay = document.createElement('div');
    overlay.id = 'nkc-fb-auth-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle at 50% 20%,#3b0764 0%,#16082c 55%,#090314 100%);z-index:10100;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;overflow-y:auto;';

    overlay.innerHTML =
      '<div style="width:100%;max-width:390px;text-align:center;">' +
        '<div style="font-size:28px;font-weight:900;background:linear-gradient(90deg,#f472b6,#fde047,#c084fc);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:4px;">💋 NEON KISS CLUB</div>' +
        '<div style="font-size:12px;color:#d8b4fe;margin-bottom:16px;">Zavrti flašu, upoznaj nove ljude i osvoji srca</div>' +
        '<div id="nkc-fb-saved-wrap" style="display:none;margin-bottom:16px;">' +
          '<div style="font-size:12px;font-weight:800;color:#e9d5ff;margin-bottom:8px;">Nedavne prijave (klikni na profil)</div>' +
          '<div id="nkc-fb-saved-list" style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;"></div>' +
        '</div>' +
        '<div style="background:rgba(28,14,56,0.94);border:1.5px solid #9333ea;border-radius:22px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.85);">' +
          '<div style="display:flex;gap:6px;margin-bottom:14px;background:#15092b;padding:4px;border-radius:12px;">' +
            '<button type="button" id="nkc-tab-login" style="flex:1;padding:8px;border:none;border-radius:9px;background:#9333ea;color:#fff;font-weight:900;font-size:13px;cursor:pointer;">Prijavi se</button>' +
            '<button type="button" id="nkc-tab-reg" style="flex:1;padding:8px;border:none;border-radius:9px;background:transparent;color:#c084fc;font-weight:800;font-size:13px;cursor:pointer;">Novi nalog</button>' +
          '</div>' +
          '<div id="nkc-reg-fields" style="display:none;flex-direction:column;gap:10px;margin-bottom:10px;">' +
            '<input type="text" id="nkc-auth-name" placeholder="Tvoje ime / nadimak u igri" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;" />' +
            '<select id="nkc-auth-gender" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;">' +
              '<option value="male">👨 Muško</option>' +
              '<option value="female">👩 Žensko</option>' +
            '</select>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
            '<input type="email" id="nkc-auth-email" placeholder="Tvoj e-mail (npr. ime@gmail.com)" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;" />' +
            '<input type="password" id="nkc-auth-pass" placeholder="Lozinka (minimum 6 znakova)" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;" />' +
            '<div id="nkc-auth-err" style="display:none;color:#fca5a5;background:rgba(153,27,27,0.45);border:1px solid #ef4444;border-radius:10px;padding:8px;font-size:12px;font-weight:700;"></div>' +
            '<button type="button" id="nkc-auth-submit" style="width:100%;padding:13px;border:none;border-radius:14px;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:15px;cursor:pointer;margin-top:4px;">Prijavi se u klub 💋</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    const tabLogin = document.getElementById('nkc-tab-login');
    const tabReg   = document.getElementById('nkc-tab-reg');
    const regBox   = document.getElementById('nkc-reg-fields');
    const subBtn   = document.getElementById('nkc-auth-submit');

    tabLogin.onclick = () => {
      authMode = 'login';
      tabLogin.style.background = '#9333ea'; tabLogin.style.color = '#fff';
      tabReg.style.background = 'transparent'; tabReg.style.color = '#c084fc';
      regBox.style.display = 'none';
      subBtn.textContent = 'Prijavi se u klub 💋';
    };

    tabReg.onclick = () => {
      authMode = 'register';
      tabReg.style.background = '#9333ea'; tabReg.style.color = '#fff';
      tabLogin.style.background = 'transparent'; tabLogin.style.color = '#c084fc';
      regBox.style.display = 'flex';
      subBtn.textContent = 'Napravi nalog (+4.000 🪙)';
    };

    const saved = getSavedAccounts();
    if (saved.length > 0) {
      document.getElementById('nkc-fb-saved-wrap').style.display = 'block';
      const listEl = document.getElementById('nkc-fb-saved-list');
      saved.forEach(acc => {
        const card = document.createElement('div');
        card.style.cssText = 'width:92px;background:#241342;border:1.5px solid #a855f7;border-radius:16px;padding:8px;cursor:pointer;position:relative;text-align:center;';
        card.innerHTML =
          '<img src="' + (acc.photo || '') + '" style="width:56px;height:56px;border-radius:14px;object-fit:cover;background:#120724;margin-bottom:4px;" />' +
          '<div style="font-size:11px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (acc.name || 'Igrač') + '</div>';
        card.onclick = () => {
          document.getElementById('nkc-auth-email').value = acc.email;
          if (acc.pass) {
            document.getElementById('nkc-auth-pass').value = acc.pass;
            handleFirebaseAuth();
          } else {
            document.getElementById('nkc-auth-pass').focus();
          }
        };
        listEl.appendChild(card);
      });
    }

    subBtn.onclick = handleFirebaseAuth;
  }

  async function handleFirebaseAuth() {
    const email   = document.getElementById('nkc-auth-email').value.trim().toLowerCase();
    const pass    = document.getElementById('nkc-auth-pass').value;
    const nameInp = document.getElementById('nkc-auth-name').value.trim();
    const gender  = document.getElementById('nkc-auth-gender').value;
    const errBox  = document.getElementById('nkc-auth-err');
    const subBtn  = document.getElementById('nkc-auth-submit');

    errBox.style.display = 'none';

    if (!email || !email.includes('@')) {
      errBox.textContent = 'Unesi ispravnu e-mail adresu (npr. ime@gmail.com).';
      errBox.style.display = 'block';
      return;
    }
    if (!pass || !(String(pass).length >= 6)) {
      errBox.textContent = 'Lozinka mora imati najmanje 6 karaktera.';
      errBox.style.display = 'block';
      return;
    }
    if (authMode === 'register' && !nameInp) {
      errBox.textContent = 'Unesi svoje ime ili nadimak u igri.';
      errBox.style.display = 'block';
      return;
    }

    subBtn.disabled = true;
    subBtn.textContent = 'Povezivanje...';

        const host = atob('aHR0cHM6Ly9pZGVudGl0eXRvb2xraXQuZ29vZ2xlYXBpcy5jb20vdjEvYWNjb3VudHM6');
    const endpoint = (authMode === 'register')
      ? host + 'signUp?key=' + API_KEY
      : host + 'signInWithPassword?key=' + API_KEY;


    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: pass, returnSecureToken: true })
      });
      const data = await res.json();

      if (data.error) {
        let msg = data.error.message;
        if (msg.includes('EMAIL_EXISTS')) msg = 'Ovaj e-mail je već registrovan! Klikni na "Prijavi se".';
        else if (msg.includes('INVALID_LOGIN_CREDENTIALS') || msg.includes('EMAIL_NOT_FOUND') || msg.includes('INVALID_PASSWORD')) msg = 'Pogrešan e-mail ili lozinka.';
        errBox.textContent = msg;
        errBox.style.display = 'block';
        subBtn.disabled = false;
        subBtn.textContent = (authMode === 'register') ? 'Napravi nalog (+4.000 🪙)' : 'Prijavi se u klub 💋';
        return;
      }

      const isBossEmail = (email === BOSS_EMAIL);
      const uid = isBossEmail ? 'boss_duki' : data.localId;

      const pRes = await fetch(DB_BASE + '/players/' + uid + '.json');
      let profile = await pRes.json();

      if (!profile) {
        profile = {
          uid: uid,
          email: email,
          name: isBossEmail ? 'CARSKI BOSS' : (nameInp || email.split('@')[0]),
          gender: gender || 'male',
                    photo: 'ai-icon.png',


          coins: isBossEmail ? 999999 : 4000,
          level: isBossEmail ? 17 : 1,
          rankId: isBossEmail ? 17 : 1,
          isBoss: isBossEmail,
          kisses: 0
        };
        await fetch(DB_BASE + '/players/' + uid + '.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profile)
        });
      }

      if (isBossEmail) {
        profile.isBoss = true;
        profile.uid = 'boss_duki';
        if (!profile.name) profile.name = 'CARSKI BOSS';
      }

      saveAccountCard({ email: email, pass: pass, name: profile.name, photo: profile.photo });
      localStorage.setItem('nkc_saved_user', JSON.stringify(profile));
      window.currentUser = profile;

      document.getElementById('nkc-fb-auth-overlay').remove();
      const lobby = document.getElementById('screenLobby');
      if (lobby) lobby.style.display = 'block';

      if (document.getElementById('lobbyName')) document.getElementById('lobbyName').textContent = profile.name;
      if (document.getElementById('lobbyAvatar')) document.getElementById('lobbyAvatar').src = profile.photo;
      if (document.getElementById('lobbyCoins')) document.getElementById('lobbyCoins').textContent = isBossEmail ? '∞' : profile.coins;

    } catch (e) {
      errBox.textContent = 'Greška pri povezivanju sa serverom.';
      errBox.style.display = 'block';
      subBtn.disabled = false;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const savedRaw = localStorage.getItem('nkc_saved_user');
    if (!savedRaw) buildFacebookAuthScreen();
  });

  setInterval(() => {
        if (localStorage.getItem('nkc_saved_user')) return;

    const lobby = document.getElementById('screenLobby');
    const room = document.getElementById('screenRoom');
    const inLobby = lobby && window.getComputedStyle(lobby).display !== 'none';
    const inRoom  = room && window.getComputedStyle(room).display !== 'none';
    if (!inLobby && !inRoom) buildFacebookAuthScreen();
  }, 800);
})();
// === POVEZIVANJE SA APP.JS I DUGMETOM "UĐI U SOBU SA FLAŠOM" ===
(function() {
  function syncToLegacyApp() {
    const raw = localStorage.getItem('nkc_saved_user');
    if (!raw) return;
    try {
      const p = JSON.parse(raw);
      if (!p || !p.uid) return;
      // Popuni sve moguće ključeve koje app.js može da traži
      localStorage.setItem('currentUser', raw);
      localStorage.setItem('nkc_user', raw);
      localStorage.setItem('user', raw);
      if (typeof currentUser !== 'undefined' && (!currentUser || !currentUser.uid)) {
        Object.assign(currentUser, p);
      }
    } catch (e) {}
  }

  setInterval(syncToLegacyApp, 500);

  // Ako stari kod izbaci "Niste prijavljeni!" pri kliku na "Uđi u sobu sa flašom", prebaci direktno u sobu
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.textContent.includes('Uđi u sobu')) {
      const raw = localStorage.getItem('nkc_saved_user');
      if (!raw) return;
      syncToLegacyApp();
      setTimeout(() => {
        const lobby = document.getElementById('screenLobby');
        const room = document.getElementById('screenRoom');
        if (room && window.getComputedStyle(room).display === 'none') {
          if (lobby) lobby.style.display = 'none';
          room.style.display = 'block';
        }
      }, 150);
    }
  }, true);
})();
// === POTPUNO PREUZIMANJE PRIJAVE I BOSS STATUSA ===
(function() {
  const origAlert = window.alert;
  window.alert = function(msg) {
    if (String(msg).includes('Niste prijavljeni')) return;
    return origAlert.apply(this, arguments);
  };

  setInterval(() => {
    const raw = localStorage.getItem('nkc_saved_user');
    if (!raw) return;
    try {
      const p = JSON.parse(raw);
      if (!p || !p.email) return;

      const isBoss = (p.email.toLowerCase() === 'dulecasper@gmail.com');
      p.isBoss = isBoss;

      if (isBoss) {
        p.uid = 'boss_duki';
        p.name = 'CARSKI BOSS';
        p.coins = 999999;
      }

      if (typeof currentUser !== 'undefined' && currentUser) {
        Object.assign(currentUser, p);
      }
      window.currentUser = p;

      const lCoins = document.getElementById('lobbyCoins');
      const rCoins = document.getElementById('roomMyCoins');
      const lName  = document.getElementById('lobbyName');

      if (isBoss) {
        if (lCoins) lCoins.textContent = '∞';
        if (rCoins) rCoins.textContent = '∞';
        if (lName && lName.textContent !== 'CARSKI BOSS') lName.textContent = 'CARSKI BOSS';
      } else {
        if (lName && p.name && lName.textContent !== p.name) lName.textContent = p.name;
        if (lCoins && p.coins !== undefined) lCoins.textContent = p.coins;
        if (rCoins && p.coins !== undefined) rCoins.textContent = p.coins;
      }
    } catch (e) {}
  }, 400);
})();

// === DUGME "ZABORAVLJENA LOZINKA?" NA EKRANU ZA PRIJAVU ===
(function() {
  const RESET_API_KEY = 'AIzaSyDBVQbHqSXmenr-88bMgjB10dFLBQ-zm78';

  function injectForgotPasswordLink() {
    const subBtn = document.getElementById('nkc-auth-submit');
    if (!subBtn || document.getElementById('nkc-forgot-pass-btn')) return;

    const forgotBtn = document.createElement('button');
    forgotBtn.type = 'button';
    forgotBtn.id = 'nkc-forgot-pass-btn';
    forgotBtn.style.cssText = 'background:transparent;border:none;color:#38bdf8;font-size:12px;font-weight:800;text-decoration:underline;cursor:pointer;margin-top:8px;padding:4px;';
    forgotBtn.textContent = '🔑 Zaboravljena lozinka?';

    forgotBtn.onclick = async () => {
      const emailInp = document.getElementById('nkc-auth-email');
      const errBox = document.getElementById('nkc-auth-err');
      const email = emailInp ? emailInp.value.trim().toLowerCase() : '';

      if (!email || !email.includes('@')) {
        if (errBox) {
          errBox.style.background = 'rgba(153,27,27,0.55)';
          errBox.style.borderColor = '#ef4444';
          errBox.style.color = '#fca5a5';
          errBox.textContent = 'Prvo upiši svoj e-mail u polje iznad, pa klikni na „Zaboravljena lozinka?“.';
          errBox.style.display = 'block';
        }
        if (emailInp) emailInp.focus();
        return;
      }

      forgotBtn.disabled = true;
      forgotBtn.textContent = 'Slanje linka na e-mail...';

      try {
        const host = atob('aHR0cHM6Ly9pZGVudGl0eXRvb2xraXQuZ29vZ2xlYXBpcy5jb20vdjEvYWNjb3VudHM6');
        const res = await fetch(host + 'sendOobCode?key=' + RESET_API_KEY, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestType: 'PASSWORD_RESET', email: email })
        });
        const data = await res.json();

        if (errBox) {
          if (data.error) {
            errBox.style.background = 'rgba(153,27,27,0.55)';
            errBox.style.borderColor = '#ef4444';
            errBox.style.color = '#fca5a5';
            errBox.textContent = 'Ovaj e-mail nije pronađen u bazi registrovanih igrača.';
          } else {
            errBox.style.background = 'rgba(6,78,59,0.75)';
            errBox.style.borderColor = '#10b981';
            errBox.style.color = '#a7f3d0';
            errBox.textContent = '✅ Link za promenu lozinke je poslat na ' + email + '! Proveri Inbox (i Spam folder).';
          }
          errBox.style.display = 'block';
        }
      } catch (e) {}

      forgotBtn.disabled = false;
      forgotBtn.textContent = '🔑 Zaboravljena lozinka?';
    };

    subBtn.parentNode.appendChild(forgotBtn);
  }

  setInterval(injectForgotPasswordLink, 600);
})();
// === SIGURNO ODJAVLJIVANJE (SAMO KLIK NA DUGME ODJAVA) ===
document.addEventListener('click', function(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const txt = (btn.textContent || '').trim();
  if (btn.id === 'btnLogout' || (txt.length <= 20 && (txt === 'Odjavi se' || txt === 'Odjava' || txt.includes('Odjavi se')))) {
    e.preventDefault();
    e.stopImmediatePropagation();
    try {
      localStorage.removeItem('nkc_saved_user');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('nkc_user');
      localStorage.removeItem('user');
      sessionStorage.clear();
    } catch (err) {}
    window.currentUser = null;
    window.location.href = window.location.pathname + '?logout=' + Date.now();
  }
}, true);


