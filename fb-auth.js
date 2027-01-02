(function() {
    // Zaštita od slučajnog brisanja prijave iz drugih skripti pri osvežavanju stranice
  const origRemove = localStorage.removeItem.bind(localStorage);
  const origClear = localStorage.clear.bind(localStorage);
  localStorage.removeItem = function(key) {
    if (key === 'nkc_permanent_session' && !window.__nkcManualLogout) return;
    origRemove(key);
  };
  localStorage.clear = function() {
    const keep = localStorage.getItem('nkc_permanent_session');
    const keepAccs = localStorage.getItem('nkc_fb_accounts');
    origClear();
    if (keep && !window.__nkcManualLogout) localStorage.setItem('nkc_permanent_session', keep);
    if (keepAccs) localStorage.setItem('nkc_fb_accounts', keepAccs);
  };

  const API_KEY = 'AIzaSyDBVQbHqSXmenr-88bMgjB10dFLBQ-zm78';
  const DB_BASE = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
  const BOSS_EMAIL = 'dulecasper@gmail.com';
  let authMode = 'login';

  function el(tag, css, text) {
    const n = document.createElement(tag);
    if (css) n.style.cssText = css;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function getSavedAccounts() {
    try { return JSON.parse(localStorage.getItem('nkc_fb_accounts') || '[]'); } catch (e) { return []; }
  }

  function saveAccountCard(acc) {
    let list = getSavedAccounts().filter(x => x.email !== acc.email);
    list.unshift(acc);
    localStorage.setItem('nkc_fb_accounts', JSON.stringify(list.slice(0, 4)));
  }

  function buildFacebookAuthScreen() {
       if (localStorage.getItem('nkc_permanent_session') && !window.__nkcManualLogout) {
   return;
 }

    if (document.getElementById('nkc-fb-auth-overlay')) return;
    if (!document.body) return;

    const oldAge = document.getElementById('screenAge');
    const oldLogin = document.getElementById('screenLogin');
    if (oldAge) oldAge.remove();
    if (oldLogin) oldLogin.remove();

    const overlay = el('div', 'position:fixed;inset:0;background:radial-gradient(circle at 50% 20%,#3b0764 0%,#16082c 55%,#090314 100%);z-index:10100;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;overflow-y:auto;font-family:sans-serif;');
    overlay.id = 'nkc-fb-auth-overlay';

    const wrap = el('div', 'width:100%;max-width:390px;text-align:center;');
    wrap.appendChild(el('div', 'font-size:28px;font-weight:900;color:#f472b6;margin-bottom:4px;', '💋 NEON KISS CLUB'));
    wrap.appendChild(el('div', 'font-size:12px;color:#d8b4fe;margin-bottom:16px;', 'Zavrti flašu, upoznaj nove ljude i osvoji srca'));



    const savedWrap = el('div', 'display:none;margin-bottom:16px;');
    savedWrap.appendChild(el('div', 'font-size:12px;font-weight:800;color:#e9d5ff;margin-bottom:8px;', 'Nedavne prijave (klikni na profil)'));
    const savedList = el('div', 'display:flex;justify-content:center;gap:12px;flex-wrap:wrap;');
    savedWrap.appendChild(savedList);
    wrap.appendChild(savedWrap);

    const card = el('div', 'background:rgba(28,14,56,0.95);border:1.5px solid #9333ea;border-radius:22px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.85);');

    const tabs = el('div', 'display:flex;gap:6px;margin-bottom:14px;background:#15092b;padding:4px;border-radius:12px;');
    const tabLogin = el('button', 'flex:1;padding:8px;border:none;border-radius:9px;background:#9333ea;color:#fff;font-weight:900;font-size:13px;cursor:pointer;', 'Prijavi se');
    tabLogin.type = 'button';
    const tabReg = el('button', 'flex:1;padding:8px;border:none;border-radius:9px;background:transparent;color:#c084fc;font-weight:800;font-size:13px;cursor:pointer;', 'Novi nalog');
    tabReg.type = 'button';
    tabs.appendChild(tabLogin);
    tabs.appendChild(tabReg);
    card.appendChild(tabs);

    const regBox = el('div', 'display:none;flex-direction:column;gap:10px;margin-bottom:10px;');
    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.id = 'nkc-auth-name';
    nameInp.placeholder = 'Tvoje ime / nadimak u igri';
    nameInp.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';

    const genderSel = document.createElement('select');
    genderSel.id = 'nkc-auth-gender';
    genderSel.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';
    const optM = document.createElement('option'); optM.value = 'male'; optM.textContent = '👨 Muško';
    const optF = document.createElement('option'); optF.value = 'female'; optF.textContent = '👩 Žensko';
    genderSel.appendChild(optM);
    genderSel.appendChild(optF);

    regBox.appendChild(nameInp);
    regBox.appendChild(genderSel);
    card.appendChild(regBox);

    const fieldsBox = el('div', 'display:flex;flex-direction:column;gap:10px;');
    const emailInp = document.createElement('input');
    emailInp.type = 'email';
    emailInp.id = 'nkc-auth-email';
    emailInp.placeholder = 'Tvoj e-mail (npr. ime@gmail.com)';
    emailInp.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';

    const passInp = document.createElement('input');
    passInp.type = 'password';
    passInp.id = 'nkc-auth-pass';
    passInp.placeholder = 'Lozinka (minimum 6 znakova)';
    passInp.style.cssText = 'width:100%;padding:12px 14px;border-radius:12px;border:1px solid #6b21a8;background:#221042;color:#fff;font-size:14px;outline:none;box-sizing:border-box;';

    const errBox = el('div', 'display:none;color:#fca5a5;background:rgba(153,27,27,0.45);border:1px solid #ef4444;border-radius:10px;padding:8px;font-size:12px;font-weight:700;');
    errBox.id = 'nkc-auth-err';

    const subBtn = el('button', 'width:100%;padding:13px;border:none;border-radius:14px;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:15px;cursor:pointer;margin-top:4px;', 'Prijavi se u klub 💋');
    subBtn.type = 'button';
    subBtn.id = 'nkc-auth-submit';

    const forgotBtn = el('button', 'background:transparent;border:none;color:#38bdf8;font-size:12px;font-weight:800;text-decoration:underline;cursor:pointer;margin-top:6px;padding:4px;', '🔑 Zaboravljena lozinka?');
    forgotBtn.type = 'button';

    fieldsBox.appendChild(emailInp);
    fieldsBox.appendChild(passInp);
    fieldsBox.appendChild(errBox);
    fieldsBox.appendChild(subBtn);
    fieldsBox.appendChild(forgotBtn);
    card.appendChild(fieldsBox);
    wrap.appendChild(card);
    overlay.appendChild(wrap);
    document.body.appendChild(overlay);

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
      savedWrap.style.display = 'block';
      saved.forEach(acc => {
        const pCard = el('div', 'width:88px;background:#241342;border:1.5px solid #a855f7;border-radius:16px;padding:8px;cursor:pointer;text-align:center;');
        const img = document.createElement('img');
        img.src = acc.photo || 'ai-icon.png';
        img.style.cssText = 'width:52px;height:52px;border-radius:14px;object-fit:cover;background:#120724;margin-bottom:4px;';
        pCard.appendChild(img);
        pCard.appendChild(el('div', 'font-size:11px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', acc.name || 'Igrač'));
        pCard.onclick = () => {
          emailInp.value = acc.email;
          if (acc.pass) {
            passInp.value = acc.pass;
            handleFirebaseAuth();
          } else {
            passInp.focus();
          }
        };
        savedList.appendChild(pCard);
      });
    }

    forgotBtn.onclick = async () => {
      const em = emailInp.value.trim().toLowerCase();
      if (!em || !em.includes('@')) {
        errBox.textContent = 'Upiši svoj e-mail u polje iznad, pa klikni Zaboravljena lozinka.';
        errBox.style.display = 'block';
        return;
      }
      forgotBtn.disabled = true;
      forgotBtn.textContent = 'Slanje...';
      try {
        const host = atob('aHR0cHM6Ly9pZGVudGl0eXRvb2xraXQuZ29vZ2xlYXBpcy5jb20vdjEvYWNjb3VudHM6');
        const res = await fetch(host + 'sendOobCode?key=' + API_KEY, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestType: 'PASSWORD_RESET', email: em })
        });
        const d = await res.json();
        errBox.textContent = d.error ? 'E-mail nije pronađen.' : ('✅ Link za promenu lozinke je poslat na ' + em);
        errBox.style.display = 'block';
      } catch (e) {}
      forgotBtn.disabled = false;
      forgotBtn.textContent = '🔑 Zaboravljena lozinka?';
    };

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
    if (!pass || String(pass).length < 6) {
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
        profile.name = 'CARSKI BOSS';
        profile.coins = 999999;
        profile.level = 99;
        profile.rankId = 99;
        await fetch(DB_BASE + '/players/boss_duki.json', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: 'boss_duki',
            email: BOSS_EMAIL,
            name: 'CARSKI BOSS',
            coins: 999999,
            level: 99,
            rankId: 99,
            isBoss: true
          })
        });
      }


      saveAccountCard({ email: email, pass: pass, name: profile.name, photo: profile.photo });
      localStorage.setItem('nkc_saved_user', JSON.stringify(profile));
      localStorage.setItem('nkc_permanent_session', JSON.stringify(profile));
sessionStorage.removeItem('nkc_logged_out_now');

      localStorage.setItem('currentUser', JSON.stringify(profile));
      window.currentUser = profile;

      const ov = document.getElementById('nkc-fb-auth-overlay');
      if (ov) ov.remove();

      const lobby = document.getElementById('screenLobby');
      if (lobby) {
        lobby.classList.add('active');
        lobby.style.display = 'block';
      }

      if (document.getElementById('lobbyName')) document.getElementById('lobbyName').textContent = profile.name;
      if (document.getElementById('lobbyAvatar')) document.getElementById('lobbyAvatar').src = profile.photo || 'ai-icon.png';
      if (document.getElementById('lobbyCoins')) document.getElementById('lobbyCoins').textContent = isBossEmail ? '∞' : profile.coins;

    } catch (e) {
      errBox.textContent = 'Greška pri povezivanju sa serverom.';
      errBox.style.display = 'block';
      subBtn.disabled = false;
    }
  }

    // Čuvamo i rezervnu kopiju sesije da je app.js ne može slučajno obrisati pri osvežavanju
    function restoreSessionOnLoad() {
    let raw = localStorage.getItem('nkc_saved_user') || localStorage.getItem('nkc_permanent_session');
    
    if (!raw && !sessionStorage.getItem('nkc_logged_out_now')) {
      const accs = getSavedAccounts();
      if (accs && accs.length > 0 && accs[0].email) {
        const isBoss = (accs[0].email.toLowerCase() === BOSS_EMAIL);
        const restored = {
          uid: isBoss ? 'boss_duki' : accs[0].email.replace(/[^a-z0-9]/gi, '_'),
          email: accs[0].email,
          name: isBoss ? 'CARSKI BOSS' : (accs[0].name || 'Igrač'),
          photo: accs[0].photo || 'ai-icon.png',
          coins: isBoss ? 999999 : 4000,
          level: isBoss ? 17 : 1,
          rankId: isBoss ? 17 : 1,
          isBoss: isBoss
        };
        raw = JSON.stringify(restored);
      }
    }

    if (!raw) {
      buildFacebookAuthScreen();
      return;
    }

    try {
      const p = JSON.parse(raw);
      if (!p || !p.email) {
        buildFacebookAuthScreen();
        return;
      }
      localStorage.setItem('nkc_saved_user', raw);
      localStorage.setItem('nkc_permanent_session', raw);
      window.currentUser = p;

      const ov = document.getElementById('nkc-fb-auth-overlay');
      if (ov) ov.remove();

      const lobby = document.getElementById('screenLobby');
      if (lobby) {
        lobby.classList.add('active');
        lobby.style.display = 'block';
      }
      if (document.getElementById('lobbyName')) document.getElementById('lobbyName').textContent = p.name || 'Igrač';
      if (document.getElementById('lobbyAvatar')) document.getElementById('lobbyAvatar').src = p.photo || 'ai-icon.png';
      if (document.getElementById('lobbyCoins')) document.getElementById('lobbyCoins').textContent = (p.email.toLowerCase() === BOSS_EMAIL) ? '∞' : (p.coins || 0);
    } catch (e) {
      buildFacebookAuthScreen();
    }
  }


  restoreSessionOnLoad();

  setInterval(() => {
    const raw = localStorage.getItem('nkc_saved_user') || localStorage.getItem('nkc_permanent_session');
    if (!raw) {
      buildFacebookAuthScreen();
      return;
    }
    try {
      const p = JSON.parse(raw);
      if (!p || !p.email) return;
      const isBoss = (p.email.toLowerCase() === BOSS_EMAIL);
      p.isBoss = isBoss;
            if (isBoss) {
        p.uid = 'boss_duki';
        p.name = 'CARSKI BOSS';
        p.coins = 999999;
        p.level = 99;
        p.rankId = 99;
        if (document.getElementById('lobbyName')) document.getElementById('lobbyName').textContent = 'CARSKI BOSS';
        if (document.getElementById('lobbyRank')) document.getElementById('lobbyRank').textContent = '👑 CARSKI BOSS';
        if (document.getElementById('lobbyCoins')) document.getElementById('lobbyCoins').textContent = '∞';
                const av = document.getElementById('lobbyAvatar');
        if (av && p.photo && p.photo.startsWith('data:image') && av.src !== p.photo) {
          av.src = p.photo;
        }

      }

      if (typeof currentUser !== 'undefined' && currentUser) Object.assign(currentUser, p);
      window.currentUser = p;
      const str = JSON.stringify(p);
      localStorage.setItem('nkc_saved_user', str);
      localStorage.setItem('nkc_permanent_session', str);
      localStorage.setItem('currentUser', str);
      localStorage.setItem('nkc_user', str);
              const ov = document.getElementById('nkc-fb-auth-overlay');
      if (ov) ov.remove();
      const oldLogin = document.getElementById('screenLogin');
      if (oldLogin) oldLogin.classList.remove('active');

    } catch (e) {}
  }, 500);

  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const txt = (btn.textContent || '').trim();
    if (btn.id === 'btnLogout' || txt === 'Odjavi se' || txt === 'Odjava') {
            window.__nkcManualLogout = true;

      e.preventDefault();
      e.stopImmediatePropagation();
      try {
        localStorage.removeItem('nkc_saved_user');
        localStorage.removeItem('nkc_permanent_session');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('nkc_user');
        localStorage.removeItem('user');
        sessionStorage.clear();
      } catch (err) {}
        sessionStorage.setItem('nkc_logged_out_now', '1');
      window.currentUser = null;
      window.location.href = window.location.pathname + '?logout=' + Date.now();
    }
  }, true);
      // Trajna promena profilne slike klikom na kamericu 📷
  window.changeProfilePhoto = function(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = async function() {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

        const av = document.getElementById('lobbyAvatar');
        if (av) av.src = dataUrl;

        const raw = localStorage.getItem('nkc_permanent_session') || localStorage.getItem('nkc_saved_user');
        if (raw) {
          try {
            const p = JSON.parse(raw);
            p.photo = dataUrl;
            const str = JSON.stringify(p);
            localStorage.setItem('nkc_permanent_session', str);
            localStorage.setItem('nkc_saved_user', str);
            localStorage.setItem('currentUser', str);
            window.currentUser = p;

            const accs = getSavedAccounts();
            if (accs.length > 0 && accs[0].email === p.email) {
              accs[0].photo = dataUrl;
              localStorage.setItem('nkc_fb_accounts', JSON.stringify(accs));
            }

            if (p.uid) {
              await fetch(DB_BASE + '/players/' + p.uid + '/photo.json', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataUrl)
              });
            }
          } catch (err) {}
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };
      // Direktno presretanje izbora slike iz galerije (nijedna druga skripta ga ne može blokirati)
  document.addEventListener('change', function(e) {
    const inp = e.target;
    if (!inp || inp.type !== 'file') return;
    const label = inp.closest('#btnChangeAvatarLabel');
    if (!label && !inp.closest('#screenLobby')) return;

    const file = inp.files && inp.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = async function() {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

        const av = document.getElementById('lobbyAvatar');
        if (av) av.src = dataUrl;

        const raw = localStorage.getItem('nkc_permanent_session') || localStorage.getItem('nkc_saved_user');
        if (raw) {
          try {
            const p = JSON.parse(raw);
            p.photo = dataUrl;
            const str = JSON.stringify(p);
            localStorage.setItem('nkc_permanent_session', str);
            localStorage.setItem('nkc_saved_user', str);
            localStorage.setItem('currentUser', str);
            window.currentUser = p;

            const accs = getSavedAccounts();
            if (accs.length > 0 && accs[0].email === p.email) {
              accs[0].photo = dataUrl;
              localStorage.setItem('nkc_fb_accounts', JSON.stringify(accs));
            }

            if (p.uid) {
              await fetch(DB_BASE + '/players/' + p.uid + '/photo.json', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataUrl)
              });
            }
          } catch (err) {}
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }, true);


})();
