(function() {
  const API_KEY = 'AIzaSyDBVQbHqSXmenr-88bMgjB10dFLBQ-zm78';
  const DB_BASE = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
  const BOSS_EMAIL = 'dulecasper@gmail.com';

  let authMode = 'login';
  let selectedGender = ''; // Nije izabrano u startu — OBAVEZNO je da igrač klikne!

  // Odmah sakrij stare HTML ekrane za godine i stari login da se nikada ne pojave kao bug
  const hideOldStyle = document.createElement('style');
  hideOldStyle.textContent = '#screenAge, #screenLogin, #screenAuth { display: none !important; }';
  document.head.appendChild(hideOldStyle);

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

    const overlay = document.createElement('div');
    overlay.id = 'nkc-fb-auth-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle at 50% 20%,#3b0764 0%,#16082c 55%,#090314 100%);z-index:10100;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;overflow-y:auto;';

    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;max-width:390px;text-align:center;';

    const logo = document.createElement('div');
    logo.style.cssText = 'font-size:28px;font-weight:900;background:linear-gradient(90deg,#f472b6,#fde047,#c084fc);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:4px;';
    logo.textContent = '💋 NEON KISS CLUB';

    const sub = document.createElement('div');
    sub.style.cssText = 'font-size:12px;color:#d8b4fe;margin-bottom:16px;';
    sub.textContent = 'Zavrti flašu, upoznaj nove ljude i osvoji srca';

    const savedWrap = document.createElement('div');
    savedWrap.id = 'nkc-fb-saved-wrap';
    savedWrap.style.cssText = 'display:none;margin-bottom:16px;';

    const savedTitle = document.createElement('div');
    savedTitle.style.cssText = 'font-size:12px;font-weight:800;color:#e9d5ff;margin-bottom:8px;';
    savedTitle.textContent = 'Nedavne prijave (klikni na profil)';

    const savedList = document.createElement('div');
    savedList.id = 'nkc-fb-saved-list';
    savedList.style.cssText = 'display:flex;justify-content:center;gap:12px;flex-wrap:wrap;';

    savedWrap.appendChild(savedTitle);
    savedWrap.appendChild(savedList);

    const cardBox = document.createElement('div');
    cardBox.style.cssText = 'background:rgba(28,14,56,0.95);border:1.5px solid #9333ea;border-radius:22px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.85);';

    // Tabovi Prijava / Novi nalog
    const tabsRow = document.createElement('div');
    tabsRow.style.cssText = 'display:flex;gap:6px;margin-bottom:14px;background:#15092b;padding:4px;border-radius:12px;';

    const tabLogin = document.createElement('button');
    tabLogin.type = 'button';
    tabLogin.id = 'nkc-tab-login';
    tabLogin.style.cssText = 'flex:1;padding:9px;border:none;border-radius:9px;background:#9333ea;color:#fff;font-weight:900;font-size:13px;cursor:pointer;';
    tabLogin.textContent = 'Prijavi se';

    const tabReg = document.createElement('button');
    tabReg.type = 'button';
    tabReg.id = 'nkc-tab-reg';
    tabReg.style.cssText = 'flex:1;padding:9px;border:none;border-radius:9px;background:transparent;color:#c084fc;font-weight:800;font-size:13px;cursor:pointer;';
    tabReg.textContent = 'Novi nalog';

    tabsRow.appendChild(tabLogin);
    tabsRow.appendChild(tabReg);

    // Polja za registraciju (Ime + OBAVEZAN izbor pola)
    const regFields = document.createElement('div');
    regFields.id = 'nkc-reg-fields';
    regFields.style.cssText = 'display:none;flex-direction:column;gap:10px;margin-bottom:10px;';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = 'nkc-auth-name';
    nameInput.placeholder = 'Tvoje ime / nadimak u igri';
    nameInput.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';

    const genderLabel = document.createElement('div');
    genderLabel.style.cssText = 'text-align:left;font-size:12px;font-weight:800;color:#fde047;margin-top:2px;';
    genderLabel.textContent = 'Izaberi pol (obavezno — ne može se kasnije menjati):';

    const genderRow = document.createElement('div');
    genderRow.id = 'nkc-gender-row';
    genderRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:4px;border-radius:14px;border:1.5px solid transparent;';

    const btnMale = document.createElement('button');
    btnMale.type = 'button';
    btnMale.id = 'nkc-gender-male';
    btnMale.style.cssText = 'padding:11px;border-radius:12px;border:1.5px solid #6b21a8;background:#221042;color:#e9d5ff;font-weight:900;font-size:14px;cursor:pointer;';
    btnMale.textContent = '👨 Muško';

    const btnFemale = document.createElement('button');
    btnFemale.type = 'button';
    btnFemale.id = 'nkc-gender-female';
    btnFemale.style.cssText = 'padding:11px;border-radius:12px;border:1.5px solid #6b21a8;background:#221042;color:#e9d5ff;font-weight:900;font-size:14px;cursor:pointer;';
    btnFemale.textContent = '👩 Žensko';

    btnMale.onclick = () => {
      selectedGender = 'male';
      genderRow.style.borderColor = 'transparent';
      btnMale.style.background = 'linear-gradient(135deg,#2563eb,#1d4ed8)';
      btnMale.style.borderColor = '#60a5fa';
      btnMale.style.color = '#ffffff';
      btnFemale.style.background = '#221042';
      btnFemale.style.borderColor = '#6b21a8';
      btnFemale.style.color = '#e9d5ff';
    };

    btnFemale.onclick = () => {
      selectedGender = 'female';
      genderRow.style.borderColor = 'transparent';
      btnFemale.style.background = 'linear-gradient(135deg,#db2777,#9d174d)';
      btnFemale.style.borderColor = '#f472b6';
      btnFemale.style.color = '#ffffff';
      btnMale.style.background = '#221042';
      btnMale.style.borderColor = '#6b21a8';
      btnMale.style.color = '#e9d5ff';
    };

    genderRow.appendChild(btnMale);
    genderRow.appendChild(btnFemale);

    regFields.appendChild(nameInput);
    regFields.appendChild(genderLabel);
    regFields.appendChild(genderRow);

    // Polja za Email, Lozinku, Grešku i Dugme
    const commonFields = document.createElement('div');
    commonFields.style.cssText = 'display:flex;flex-direction:column;gap:10px;';

    const emailInput = document.createElement('input');
    emailInput.type = 'email';
    emailInput.id = 'nkc-auth-email';
    emailInput.placeholder = 'Tvoj e-mail (npr. ime@gmail.com)';
    emailInput.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';

    const passInput = document.createElement('input');
    passInput.type = 'password';
    passInput.id = 'nkc-auth-pass';
    passInput.placeholder = 'Lozinka (minimum 6 znakova)';
    passInput.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';

    const errBox = document.createElement('div');
    errBox.id = 'nkc-auth-err';
    errBox.style.cssText = 'display:none;color:#fca5a5;background:rgba(153,27,27,0.55);border:1.5px solid #ef4444;border-radius:10px;padding:9px;font-size:12px;font-weight:800;';

    const subBtn = document.createElement('button');
    subBtn.type = 'button';
    subBtn.id = 'nkc-auth-submit';
    subBtn.style.cssText = 'width:100%;padding:13px;border:none;border-radius:14px;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:15px;cursor:pointer;margin-top:4px;';
    subBtn.textContent = 'Prijavi se u klub 💋';

    commonFields.appendChild(emailInput);
    commonFields.appendChild(passInput);
    commonFields.appendChild(errBox);
    commonFields.appendChild(subBtn);

    cardBox.appendChild(tabsRow);
    cardBox.appendChild(regFields);
    cardBox.appendChild(commonFields);

    wrap.appendChild(logo);
    wrap.appendChild(sub);
    wrap.appendChild(savedWrap);
    wrap.appendChild(cardBox);
    overlay.appendChild(wrap);
    document.body.appendChild(overlay);
    tabLogin.onclick = () => {
      authMode = 'login';
      errBox.style.display = 'none';
      tabLogin.style.background = '#9333ea'; tabLogin.style.color = '#fff';
      tabReg.style.background = 'transparent'; tabReg.style.color = '#c084fc';
      regFields.style.display = 'none';
      subBtn.textContent = 'Prijavi se u klub 💋';
    };

    tabReg.onclick = () => {
      authMode = 'register';
      errBox.style.display = 'none';
      selectedGender = '';
      btnMale.style.background = '#221042'; btnMale.style.borderColor = '#6b21a8'; btnMale.style.color = '#e9d5ff';
      btnFemale.style.background = '#221042'; btnFemale.style.borderColor = '#6b21a8'; btnFemale.style.color = '#e9d5ff';
      tabReg.style.background = '#9333ea'; tabReg.style.color = '#fff';
      tabLogin.style.background = 'transparent'; tabLogin.style.color = '#c084fc';
      regFields.style.display = 'flex';
      subBtn.textContent = 'Napravi nalog (+4.000 🪙)';
    };

    const saved = getSavedAccounts();
    if (saved.length > 0) {
      savedWrap.style.display = 'block';
      saved.forEach(acc => {
        const card = document.createElement('div');
        card.style.cssText = 'width:92px;background:#241342;border:1.5px solid #a855f7;border-radius:16px;padding:8px;cursor:pointer;position:relative;text-align:center;';

        const img = document.createElement('img');
        img.src = acc.photo || '';
        img.style.cssText = 'width:56px;height:56px;border-radius:14px;object-fit:cover;background:#120724;margin-bottom:4px;';

        const nm = document.createElement('div');
        nm.style.cssText = 'font-size:11px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
        nm.textContent = acc.name || 'Igrač';

        card.appendChild(img);
        card.appendChild(nm);
        card.onclick = () => {
          emailInput.value = acc.email;
          if (acc.pass) {
            passInput.value = acc.pass;
            handleFirebaseAuth();
          } else {
            passInput.focus();
          }
        };
        savedList.appendChild(card);
      });
    }

    subBtn.onclick = handleFirebaseAuth;
  }

  async function handleFirebaseAuth() {
    const email   = document.getElementById('nkc-auth-email').value.trim().toLowerCase();
    const pass    = document.getElementById('nkc-auth-pass').value;
    const nameInp = document.getElementById('nkc-auth-name').value.trim();
    const errBox  = document.getElementById('nkc-auth-err');
    const subBtn  = document.getElementById('nkc-auth-submit');
    const gRow    = document.getElementById('nkc-gender-row');

    errBox.style.display = 'none';

    if (authMode === 'register') {
      if (!nameInp) {
        errBox.textContent = 'Unesi svoje ime ili nadimak u igri!';
        errBox.style.display = 'block';
        return;
      }
      if (selectedGender !== 'male' && selectedGender !== 'female') {
        errBox.textContent = '⚠️ Obavezno izaberi pol (Muško ili Žensko) pre ulaska!';
        errBox.style.display = 'block';
        if (gRow) gRow.style.borderColor = '#ef4444';
        return;
      }
    }

    if (!email || !email.includes('@')) {
      errBox.textContent = 'Unesi ispravnu e-mail adresu (npr. ime@gmail.com).';
      errBox.style.display = 'block';
      return;
    }
    if (!pass || String(pass).length < 6) {
      errBox.textContent = 'Lozinka mora imati najmanje 6 karaktera.';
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
          gender: selectedGender || 'male',
          photo: 'https://dicebear.com' + encodeURIComponent(uid),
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

      const ov = document.getElementById('nkc-fb-auth-overlay');
      if (ov) ov.remove();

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

  function lockProfileGender() {
    const gBox = document.getElementById('genderSelectBox');
    if (!gBox) return;

    const raw = localStorage.getItem('nkc_saved_user');
    if (!raw) return;
    try {
      const p = JSON.parse(raw);
      const isFemale = (p.gender === 'female' || p.gender === 'Z' || p.gender === 'žensko');
      const label = isFemale ? '👩 Žensko 🔒' : '👨 Muško 🔒';

      gBox.style.pointerEvents = 'none';
      gBox.textContent = '';
      const badge = document.createElement('span');
      badge.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:10px;background:#f1f5f9;border:1px solid #cbd5e1;color:#334155;font-size:12px;font-weight:800;';
      badge.textContent = 'Pol: ' + label;
      gBox.appendChild(badge);
    } catch (e) {}
  }

  window.setPlayerGender = function() {
    return false;
  };

  window.addEventListener('DOMContentLoaded', () => {
    const savedRaw = localStorage.getItem('nkc_saved_user');
    if (!savedRaw) buildFacebookAuthScreen();
    lockProfileGender();
  });

  setInterval(() => {
    const lobby = document.getElementById('screenLobby');
    const room = document.getElementById('screenRoom');
    const inLobby = lobby && window.getComputedStyle(lobby).display !== 'none';
    const inRoom  = room && window.getComputedStyle(room).display !== 'none';
    if (!inLobby && !inRoom) buildFacebookAuthScreen();
    if (inLobby) lockProfileGender();
  }, 600);
})();

(function() {
  function syncToLegacyApp() {
    const raw = localStorage.getItem('nkc_saved_user');
    if (!raw) return;
    try {
      const p = JSON.parse(raw);
      if (!p || !p.uid) return;
      localStorage.setItem('currentUser', raw);
      localStorage.setItem('nkc_user', raw);
      localStorage.setItem('user', raw);
      if (typeof currentUser !== 'undefined' && (!currentUser || !currentUser.uid)) {
        Object.assign(currentUser, p);
      }
    } catch (e) {}
  }

  setInterval(syncToLegacyApp, 500);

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

      const isBoss = (p.email.toLowerCase() === 'dulecasper@gmail.com' || p.isBoss);
      if (isBoss) {
        p.isBoss = true;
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
        if (lName && !lName.textContent.includes('BOSS')) lName.textContent = 'CARSKI BOSS';
      } else {
        if (lCoins && (lCoins.textContent === '0' || lCoins.textContent === '100')) lCoins.textContent = p.coins || 4000;
        if (rCoins && (rCoins.textContent === '0' || rCoins.textContent === '100')) rCoins.textContent = p.coins || 4000;
      }
    } catch (e) {}
  }, 400);
})();
