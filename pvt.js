(function() {
  let activePartner = null;
  let lastNotifiedTs = Number(localStorage.getItem('nkc_pvt_last_ts') || Date.now());

  function getDbUrl() {
    if (typeof DB_URL !== 'undefined' && DB_URL) return DB_URL;
    if (window.DB_URL) return window.DB_URL;
    return '';
  }

  function getMe() {
    let u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
    if (!u.uid) {
      try { u = Object.assign({}, JSON.parse(localStorage.getItem('nkc_saved_user') || '{}'), u); } catch (e) {}
    }
    const lCoins = document.getElementById('lobbyCoins');
    const pageText = document.body.innerText || '';
    if ((lCoins && lCoins.textContent.includes('∞')) || pageText.includes('CARSKI BOSS')) {
      u.isBoss = true;
      if (!u.uid) u.uid = 'boss_duki';
      if (!u.name) u.name = 'CARSKI BOSS';
    }
    if (!u.uid) u.uid = 'guest_' + (u.name || 'user');
    return u;
  }

  function getThreadId(u1, u2) {
    return [String(u1), String(u2)].sort().join('__');
  }

  function createMessengerUI() {
    if (document.getElementById('nkc-msg-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'nkc-msg-modal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:#0d061c;z-index:10050;flex-direction:column;height:100dvh;';

    modal.innerHTML =
      '<div style="padding:10px 14px;background:linear-gradient(90deg,#1e1035,#311663);border-bottom:1.5px solid #9333ea;display:flex;align-items:center;gap:10px;">' +
        '<button type="button" id="nkc-msg-back" style="display:none;padding:6px 12px;border:none;border-radius:10px;background:#4c1d95;color:#fff;font-weight:900;font-size:13px;cursor:pointer;">← Nazad</button>' +
        '<img id="nkc-msg-header-av" src="" style="display:none;width:36px;height:36px;border-radius:50%;object-fit:cover;border:1.5px solid #fde047;" />' +
        '<div style="flex:1;min-width:0;">' +
          '<div id="nkc-msg-title" style="font-weight:900;font-size:16px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">💬 Poruke</div>' +
          '<div id="nkc-msg-sub" style="font-size:11px;color:#4ade80;font-weight:700;">Messenger</div>' +
        '</div>' +
        '<button type="button" id="nkc-msg-close" style="width:34px;height:34px;border:none;border-radius:10px;background:#3b1d6e;color:#fff;font-weight:900;font-size:16px;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div id="nkc-msg-inbox" style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;"></div>' +
      '<div id="nkc-msg-thread" style="display:none;flex:1;flex-direction:column;overflow:hidden;">' +
        '<div id="nkc-msg-list" style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;"></div>' +
        '<form id="nkc-msg-form" style="padding:10px;background:#180b33;border-top:1px solid #581c87;display:flex;align-items:center;gap:8px;">' +
          '<input type="text" id="nkc-msg-input" placeholder="Napiši poruku..." autocomplete="off" style="flex:1;padding:12px 16px;border-radius:22px;border:1.5px solid #7e22ce;background:#25134a;color:#fff;font-size:15px;outline:none;" />' +
          '<button type="submit" style="width:44px;height:44px;border:none;border-radius:50%;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:18px;cursor:pointer;">➤</button>' +
        '</form>' +
      '</div>';

    document.body.appendChild(modal);

    document.getElementById('nkc-msg-close').onclick = () => {
      modal.style.display = 'none';
      activePartner = null;
    };
    document.getElementById('nkc-msg-back').onclick = () => {
      activePartner = null;
      showInbox();
    };
    document.getElementById('nkc-msg-form').onsubmit = (e) => {
      e.preventDefault();
      sendPvtMessage();
    };
  }
  function showInbox() {
    document.getElementById('nkc-msg-back').style.display = 'none';
    document.getElementById('nkc-msg-header-av').style.display = 'none';
    document.getElementById('nkc-msg-thread').style.display = 'none';
    document.getElementById('nkc-msg-inbox').style.display = 'flex';
    document.getElementById('nkc-msg-title').textContent = '💬 Poruke';
    document.getElementById('nkc-msg-sub').textContent = 'Privatni razgovori';
    loadInboxList();
  }

  window.openPrivateChat = function(uid, name, photo) {
    createMessengerUI();
    activePartner = { uid: uid, name: name || 'Igrač', photo: photo || '' };
    const me = getMe();
    const db = getDbUrl();
    if (db) {
      fetch(db + '/pvt_inbox/' + me.uid + '/' + uid + '/unread.json', {
        method: 'PUT',
        body: JSON.stringify(false)
      }).catch(() => {});
    }

    const bubble = document.getElementById('nkc-messenger-head');
    if (bubble) bubble.style.display = 'none';

    document.getElementById('nkc-msg-modal').style.display = 'flex';
    document.getElementById('nkc-msg-inbox').style.display = 'none';
    document.getElementById('nkc-msg-thread').style.display = 'flex';
    document.getElementById('nkc-msg-back').style.display = 'inline-block';

    const av = document.getElementById('nkc-msg-header-av');
    if (photo) { av.src = photo; av.style.display = 'block'; } else { av.style.display = 'none'; }

    document.getElementById('nkc-msg-title').textContent = activePartner.name;
    document.getElementById('nkc-msg-sub').textContent = '● Online • Privatni čet';
    loadThreadMessages();
    setTimeout(() => { document.getElementById('nkc-msg-input')?.focus(); }, 150);
  };

  window.openPvtInbox = function() {
    createMessengerUI();
    activePartner = null;
    const bubble = document.getElementById('nkc-messenger-head');
    if (bubble) bubble.style.display = 'none';
    document.getElementById('nkc-msg-modal').style.display = 'flex';
    showInbox();
  };

  async function loadInboxList() {
    const box = document.getElementById('nkc-msg-inbox');
    const db = getDbUrl();
    if (!box || !db) return;
    const me = getMe();

    try {
      const res = await fetch(db + '/pvt_inbox/' + me.uid + '.json');
      const data = await res.json();
      box.innerHTML = '';
      if (!data) {
        box.innerHTML = '<div style="color:#c084fc;text-align:center;padding:40px 15px;font-size:14px;">Još uvek nemaš privatnih poruka.<br><br>Klikni na bilo kog igrača u sobi i izaberi <b>💬 PVT poruka</b>!</div>';
        return;
      }

      const items = Object.values(data).sort((a, b) => (b.ts || 0) - (a.ts || 0));
      items.forEach(item => {
        const isUnread = Boolean(item.unread);
        const row = document.createElement('div');
        row.style.cssText = isUnread
          ? 'background:linear-gradient(90deg,#3b1675,#241342);border:1.5px solid #ec4899;border-radius:16px;padding:10px 12px;display:flex;align-items:center;gap:12px;cursor:pointer;'
          : 'background:#1e1038;border:1px solid #4c1d95;border-radius:16px;padding:10px 12px;display:flex;align-items:center;gap:12px;cursor:pointer;';

        row.innerHTML =
          '<img src="' + (item.photo || '') + '" style="width:48px;height:48px;border-radius:50%;object-fit:cover;background:#120724;border:1.5px solid #a855f7;" />' +
          '<div style="flex:1;min-width:0;">' +
            '<div style="font-weight:900;font-size:15px;color:#fff;">' + (item.name || 'Igrač') + '</div>' +
            '<div style="font-size:13px;font-weight:' + (isUnread ? '800' : '500') + ';color:' + (isUnread ? '#fde047' : '#d8b4fe') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (item.lastText || '') + '</div>' +
          '</div>' +
          (isUnread ? '<span style="width:12px;height:12px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444;"></span>' : '');

        row.onclick = () => window.openPrivateChat(item.uid, item.name, item.photo);
        box.appendChild(row);
      });
    } catch (e) {}
  }
  async function loadThreadMessages() {
    const db = getDbUrl();
    if (!activePartner || !db) return;
    const listEl = document.getElementById('nkc-msg-list');
    if (!listEl) return;

    const me = getMe();
    const tid = getThreadId(me.uid, activePartner.uid);

    try {
      const res = await fetch(db + '/pvt_chats/' + tid + '.json');
      const data = await res.json();
      const msgs = data ? Object.values(data).slice(-15) : [];
      const key = JSON.stringify(msgs);
      if (listEl.getAttribute('data-key') === key) return;
      listEl.setAttribute('data-key', key);

      listEl.innerHTML = '';
      msgs.forEach(m => {
        const isMine = (m.fromUid === me.uid);
        const bubble = document.createElement('div');
        bubble.style.cssText = isMine
          ? 'align-self:flex-end;max-width:78%;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;padding:10px 14px;border-radius:18px 18px 4px 18px;font-size:15px;font-weight:700;line-height:1.3;'
          : 'align-self:flex-start;max-width:78%;background:#26134a;border:1px solid #6b21a8;color:#fff;padding:10px 14px;border-radius:18px 18px 18px 4px;font-size:15px;font-weight:700;line-height:1.3;';
        bubble.textContent = m.text || '';
        listEl.appendChild(bubble);
      });
      listEl.scrollTop = listEl.scrollHeight;
    } catch (e) {}
  }

  async function sendPvtMessage() {
    const db = getDbUrl();
    if (!activePartner || !db) return;
    const inp = document.getElementById('nkc-msg-input');
    const text = inp ? inp.value.trim() : '';
    if (!text) return;

    const me = getMe();
    const tid = getThreadId(me.uid, activePartner.uid);
    const now = Date.now();
    inp.value = '';

    await fetch(db + '/pvt_chats/' + tid + '.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromUid: me.uid, text: text, ts: now })
    });

    await fetch(db + '/pvt_inbox/' + me.uid + '/' + activePartner.uid + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: activePartner.uid, name: activePartner.name, photo: activePartner.photo, lastText: 'Ti: ' + text, unread: false, ts: now })
    });
    await fetch(db + '/pvt_inbox/' + activePartner.uid + '/' + me.uid + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: me.uid, name: me.name, photo: me.photo || '', lastText: text, unread: true, ts: now })
    });

    const keysRes = await fetch(db + '/pvt_chats/' + tid + '.json?shallow=true');
    const keysObj = await keysRes.json();
    if (keysObj) {
      const keys = Object.keys(keysObj).sort();
      if (keys.length > 15) {
        for (const k of keys.slice(0, keys.length - 15)) {
          await fetch(db + '/pvt_chats/' + tid + '/' + k + '.json', { method: 'DELETE' });
        }
      }
    }
    loadThreadMessages();
  }

  async function checkUnreadAndPlaceButtons() {
    const db = getDbUrl();
    const me = getMe();
    const lobby = document.getElementById('screenLobby');
    const room = document.getElementById('screenRoom');
    const inLobby = lobby && window.getComputedStyle(lobby).display !== 'none';
    const inRoom  = room && window.getComputedStyle(room).display !== 'none';

    let lobbyBtn = document.getElementById('nkc-pvt-lobby-btn');
    if (!lobbyBtn) {
      lobbyBtn = document.createElement('button');
      lobbyBtn.type = 'button';
      lobbyBtn.id = 'nkc-pvt-lobby-btn';
      lobbyBtn.style.cssText = 'display:none;position:fixed;top:12px;right:108px;width:42px;height:42px;border:1.5px solid #a855f7;border-radius:12px;background:#241342;align-items:center;justify-content:center;cursor:pointer;z-index:9990;padding:4px;';
      lobbyBtn.innerHTML =
        '<img src="pvt-icon.png" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" style="width:28px;height:28px;object-fit:contain;" />' +
        '<span style="display:none;font-size:20px;">💬</span>' +
        '<span class="nkc-pvt-cnt" style="display:none;position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font-size:11px;font-weight:900;align-items:center;justify-content:center;">0</span>';
      lobbyBtn.onclick = window.openPvtInbox;
      document.body.appendChild(lobbyBtn);
    }
    lobbyBtn.style.display = inLobby ? 'flex' : 'none';

    const clubMenu = document.getElementById('clubMenuModal') || document.querySelector('[id*="Menu"]');
    if (clubMenu && !document.getElementById('nkc-pvt-menu-btn')) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.id = 'nkc-pvt-menu-btn';
      mBtn.style.cssText = 'width:100%;margin-top:10px;padding:14px;border:1.5px solid #a855f7;border-radius:14px;background:linear-gradient(135deg,#3b1d6e,#241342);color:#fff;font-weight:900;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;';
      mBtn.innerHTML = '💬 Privatne poruke <span class="nkc-pvt-cnt" style="display:none;background:#ef4444;color:#fff;padding:1px 7px;border-radius:10px;font-size:12px;">0</span>';
      mBtn.onclick = () => {
        clubMenu.style.display = 'none';
        window.openPvtInbox();
      };
      const btnsContainer = clubMenu.querySelector('button')?.parentElement;
      if (btnsContainer) btnsContainer.appendChild(mBtn);
    }

    if ((!inLobby && !inRoom) || !db) return;

    try {
      const res = await fetch(db + '/pvt_inbox/' + me.uid + '.json');
      const data = await res.json();
      const unreadList = data ? Object.values(data).filter(x => x.unread) : [];
      const count = unreadList.length;

      document.querySelectorAll('.nkc-pvt-cnt').forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
      });

      let head = document.getElementById('nkc-messenger-head');
      if (count > 0 && !activePartner) {
        const latest = unreadList.sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
        if (!head) {
          head = document.createElement('div');
          head.id = 'nkc-messenger-head';
          head.style.cssText = 'position:fixed;top:64px;right:12px;display:flex;align-items:center;gap:8px;background:rgba(24,11,51,0.96);border:2px solid #ec4899;border-radius:30px;padding:4px 12px 4px 4px;z-index:10040;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.85);';
          document.body.appendChild(head);
        }
        head.style.display = 'flex';
        head.innerHTML =
          '<div style="position:relative;width:42px;height:42px;">' +
            '<img src="' + (latest.photo || '') + '" style="width:42px;height:42px;border-radius:50%;object-fit:cover;background:#120724;" />' +
            '<span style="position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;">' + count + '</span>' +
          '</div>' +
          '<div style="max-width:140px;">' +
            '<div style="font-size:11px;font-weight:900;color:#fde047;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">💬 ' + (latest.name || 'Nova poruka') + '</div>' +
            '<div style="font-size:11px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (latest.lastText || '') + '</div>' +
          '</div>';
        head.onclick = () => window.openPrivateChat(latest.uid, latest.name, latest.photo);

        if ((latest.ts || 0) > lastNotifiedTs) {
          lastNotifiedTs = latest.ts;
          localStorage.setItem('nkc_pvt_last_ts', String(lastNotifiedTs));
          if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        }
      } else if (head) {
        head.style.display = 'none';
      }
    } catch (e) {}
  }

  setInterval(() => {
    checkUnreadAndPlaceButtons();
    if (activePartner) loadThreadMessages();
  }, 1500);
})();
// === INDIKATOR "IME PIŠE..." U PRIVATNOM ČETU ===
(function() {
  let typingBound = false;
  let lastSentTyping = 0;

  function getDb() {
    if (typeof DB_URL !== 'undefined' && DB_URL) return DB_URL;
    return window.DB_URL || 'https://firebaseio.com';
  }

  function getMeUid() {
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) return currentUser.uid;
    try {
      const s = JSON.parse(localStorage.getItem('nkc_saved_user') || '{}');
      if (s.uid) return s.uid;
    } catch (e) {}
    return document.body.innerText.includes('CARSKI BOSS') ? 'boss_duki' : '';
  }

  setInterval(async () => {
    const inp = document.getElementById('nkc-msg-input');
    const sub = document.getElementById('nkc-msg-sub');
    const titleEl = document.getElementById('nkc-msg-title');
    const modal = document.getElementById('nkc-msg-modal');
    const thread = document.getElementById('nkc-msg-thread');

    // 1. Pošalji signal u bazu dok kucaš
    if (inp && !typingBound) {
      typingBound = true;
      inp.addEventListener('input', () => {
        const now = Date.now();
        if (now - lastSentTyping < 2000) return;
        lastSentTyping = now;
        const myUid = getMeUid();
        const partnerName = titleEl ? titleEl.textContent.trim() : '';
        if (!myUid || !partnerName) return;
        fetch(getDb() + '/pvt_typing/' + myUid + '.json', {
          method: 'PUT',
          body: JSON.stringify({ ts: now })
        }).catch(() => {});
      });
    }

    // 2. Proveri da li sagovornik trenutno kuca (u poslednje 3.5 sekunde)
    if (!modal || modal.style.display === 'none' || !thread || thread.style.display === 'none' || !sub) return;
    const myUid = getMeUid();
    const partnerName = titleEl ? titleEl.textContent.trim() : 'Igrač';

    try {
      const inboxRes = await fetch(getDb() + '/pvt_inbox/' + myUid + '.json');
      const inboxData = await inboxRes.json();
      if (!inboxData) return;
      const partner = Object.values(inboxData).find(x => x.name === partnerName);
      if (!partner || !partner.uid) return;

      const tRes = await fetch(getDb() + '/pvt_typing/' + partner.uid + '.json');
      const tData = await tRes.json();
      if (tData && tData.ts && (Date.now() - tData.ts < 3500)) {
        sub.textContent = '✍️ ' + partnerName + ' piše...';
        sub.style.color = '#fde047';
      } else {
        sub.textContent = '● Online • Privatni čet';
        sub.style.color = '#4ade80';
      }
    } catch (e) {}
  }, 1200);
})();
// === MODERAN ZVUK ZA NOVU PRIVATNU PORUKU ===
(function() {
  let audioCtx = null;
  let lastSoundTs = Number(localStorage.getItem('nkc_pvt_sound_ts') || Date.now());

  function playMessengerDing() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const notes = [880, 1174.66]; // Prijatan dvotonski Messenger zvuk (A5 -> D6)
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.18, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.36);
      });
    } catch (e) {}
  }

  // Otključaj zvuk na prvi dodir ekrana (pravilo za mobilne pregledače)
  document.addEventListener('touchstart', () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx && !audioCtx) audioCtx = new Ctx();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }, { once: true });

  setInterval(async () => {
    const db = (typeof DB_URL !== 'undefined' && DB_URL) ? DB_URL : (window.DB_URL || '');
    const u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
    const uid = u.uid || (document.body.innerText.includes('CARSKI BOSS') ? 'boss_duki' : '');
    if (!db || !uid) return;

    try {
      const res = await fetch(db + '/pvt_inbox/' + uid + '.json');
      const data = await res.json();
      if (!data) return;
      const unread = Object.values(data).filter(x => x.unread && (x.ts || 0) > lastSoundTs);
      if (unread.length > 0) {
        const newestTs = Math.max(...unread.map(x => x.ts || 0));
        lastSoundTs = newestTs;
        localStorage.setItem('nkc_pvt_sound_ts', String(lastSoundTs));
        playMessengerDing();
      }
    } catch (e) {}
  }, 1500);
})();
