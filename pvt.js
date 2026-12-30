(function() {
  let activePvtPartner = null; // { uid, name, photo, frame }
  let unreadCount = 0;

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
    const savedFrame = localStorage.getItem('nkc_my_active_frame');
    if (savedFrame) u.activeFrame = savedFrame;
    if (!u.frame && u.activeFrame && typeof SHOP_CATALOG !== 'undefined') {
      const fObj = SHOP_CATALOG.find(i => i.id === u.activeFrame);
      if (fObj && fObj.img) u.frame = fObj.img;
    }
    return u;
  }

  function getThreadId(uid1, uid2) {
    return [String(uid1), String(uid2)].sort().join('__');
  }

  function createPvtModal() {
    if (document.getElementById('nkc-pvt-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'nkc-pvt-modal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(10,5,24,0.92);z-index:10005;align-items:center;justify-content:center;padding:12px;';

    modal.innerHTML =
      '<div style="width:100%;max-width:440px;height:82vh;max-height:620px;background:linear-gradient(180deg,#1f103d 0%,#100721 100%);border:1.5px solid #a855f7;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 15px 40px rgba(0,0,0,0.95);">' +
        '<div style="padding:12px 14px;background:#291452;border-bottom:1px solid #581c87;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<button type="button" id="nkc-pvt-back" style="display:none;padding:6px 10px;border:none;border-radius:10px;background:#3b1d6e;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">← Nazad</button>' +
          '<div id="nkc-pvt-title" style="flex:1;font-weight:900;font-size:15px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">💬 Privatne poruke</div>' +
          '<button type="button" id="nkc-pvt-close" style="width:32px;height:32px;border:none;border-radius:10px;background:#3b1d6e;color:#fff;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        '<div id="nkc-pvt-inbox" style="flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;"></div>' +
        '<div id="nkc-pvt-chat-view" style="display:none;flex:1;flex-direction:column;overflow:hidden;">' +
          '<div id="nkc-pvt-messages" style="flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;"></div>' +
          '<form id="nkc-pvt-form" style="padding:10px;background:#190c33;border-top:1px solid #4c1d95;display:flex;gap:8px;">' +
            '<input type="text" id="nkc-pvt-input" placeholder="Napiši privatnu poruku..." autocomplete="off" style="flex:1;padding:10px 14px;border-radius:14px;border:1px solid #6b21a8;background:#26134d;color:#fff;font-size:14px;outline:none;" />' +
            '<button type="submit" style="padding:0 16px;border:none;border-radius:14px;background:linear-gradient(135deg,#ec4899,#9333ea);color:#fff;font-weight:900;font-size:15px;cursor:pointer;">➤</button>' +
          '</form>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    document.getElementById('nkc-pvt-close').onclick = () => { modal.style.display = 'none'; };
    document.getElementById('nkc-pvt-back').onclick = () => {
      activePvtPartner = null;
      showInboxView();
    };
    document.getElementById('nkc-pvt-form').onsubmit = (e) => {
      e.preventDefault();
      sendPrivateMsg();
    };
  }
  function showInboxView() {
    document.getElementById('nkc-pvt-back').style.display = 'none';
    document.getElementById('nkc-pvt-chat-view').style.display = 'none';
    document.getElementById('nkc-pvt-inbox').style.display = 'flex';
    document.getElementById('nkc-pvt-title').textContent = '💬 Privatne poruke';
    loadInbox();
  }

  window.openPrivateChat = function(uid, name, photo, frame) {
    createPvtModal();
    activePvtPartner = { uid: uid, name: name || 'Igrač', photo: photo || '', frame: frame || '' };
    document.getElementById('nkc-pvt-modal').style.display = 'flex';
    document.getElementById('nkc-pvt-inbox').style.display = 'none';
    document.getElementById('nkc-pvt-chat-view').style.display = 'flex';
    document.getElementById('nkc-pvt-back').style.display = 'inline-block';
    document.getElementById('nkc-pvt-title').textContent = '💬 ' + activePvtPartner.name;
    loadPrivateMessages();
  };

  window.openPvtInbox = function() {
    createPvtModal();
    activePvtPartner = null;
    unreadCount = 0;
    updatePvtBadge();
    document.getElementById('nkc-pvt-modal').style.display = 'flex';
    showInboxView();
  };

  async function loadInbox() {
    const box = document.getElementById('nkc-pvt-inbox');
    if (!box) return;
    const me = getMe();
    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';

    box.innerHTML = '<div style="color:#d8b4fe;text-align:center;padding:20px;font-size:13px;">Učitavanje poruka...</div>';
    try {
      const res = await fetch(dbBase + '/pvt_inbox/' + me.uid + '.json');
      const data = await res.json();
      box.innerHTML = '';
      if (!data) {
        box.innerHTML = '<div style="color:#a78bfa;text-align:center;padding:30px 10px;font-size:13px;">Još uvek nemaš privatnih poruka.<br>Klikni na bilo kog igrača u sobi da mu pošalješ poruku!</div>';
        return;
      }
      const list = Object.values(data).sort((a, b) => (b.ts || 0) - (a.ts || 0));
      list.forEach(item => {
        const row = document.createElement('div');
        row.style.cssText = 'background:#241342;border:1px solid #581c87;border-radius:14px;padding:10px;display:flex;align-items:center;gap:12px;cursor:pointer;';
        row.innerHTML =
          '<img src="' + (item.photo || '') + '" style="width:46px;height:46px;border-radius:12px;object-fit:cover;background:#150a29;" />' +
          '<div style="flex:1;min-width:0;">' +
            '<div style="font-weight:900;font-size:14px;color:#fff;">' + (item.name || 'Igrač') + '</div>' +
            '<div style="font-size:12px;color:#d8b4fe;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (item.lastText || '') + '</div>' +
          '</div>';
        row.onclick = () => window.openPrivateChat(item.uid, item.name, item.photo, item.frame || '');
        box.appendChild(row);
      });
    } catch (e) {}
  }

  async function loadPrivateMessages() {
    if (!activePvtPartner) return;
    const msgBox = document.getElementById('nkc-pvt-messages');
    if (!msgBox) return;

    const me = getMe();
    const tid = getThreadId(me.uid, activePvtPartner.uid);
    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';

    try {
      const res = await fetch(dbBase + '/pvt_chats/' + tid + '.json');
      const data = await res.json();
      const msgs = data ? Object.values(data).slice(-15) : [];
      const key = JSON.stringify(msgs);
      if (msgBox.getAttribute('data-key') === key) return;
      msgBox.setAttribute('data-key', key);

      msgBox.innerHTML = '';
      msgs.forEach(m => {
        const isMine = (m.fromUid === me.uid);
        const bubble = document.createElement('div');
        bubble.style.cssText = isMine
          ? 'align-self:flex-end;max-width:78%;background:linear-gradient(135deg,#9333ea,#ec4899);color:#fff;padding:8px 12px;border-radius:14px 14px 4px 14px;font-size:14px;font-weight:700;'
          : 'align-self:flex-start;max-width:78%;background:#291552;border:1px solid #6b21a8;color:#fff;padding:8px 12px;border-radius:14px 14px 14px 4px;font-size:14px;font-weight:700;';
        bubble.textContent = m.text || '';
        msgBox.appendChild(bubble);
      });
      msgBox.scrollTop = msgBox.scrollHeight;
    } catch (e) {}
  }

  async function sendPrivateMsg() {
    if (!activePvtPartner) return;
    const inp = document.getElementById('nkc-pvt-input');
    const text = inp ? inp.value.trim() : '';
    if (!text) return;

    const me = getMe();
    const tid = getThreadId(me.uid, activePvtPartner.uid);
    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';
    inp.value = '';

    await fetch(dbBase + '/pvt_chats/' + tid + '.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromUid: me.uid, text: text, ts: Date.now() })
    });

    // Ažuriraj inbox za oba igrača
    await fetch(dbBase + '/pvt_inbox/' + me.uid + '/' + activePvtPartner.uid + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: activePvtPartner.uid, name: activePvtPartner.name, photo: activePvtPartner.photo, lastText: 'Ti: ' + text, ts: Date.now() })
    });
    await fetch(dbBase + '/pvt_inbox/' + activePvtPartner.uid + '/' + me.uid + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: me.uid, name: me.name, photo: me.photo || '', lastText: text, unread: true, ts: Date.now() })
    });

    // Očisti stare poruke (čuva 15 zadnjih)
    const keysRes = await fetch(dbBase + '/pvt_chats/' + tid + '.json?shallow=true');
    const keysObj = await keysRes.json();
    if (keysObj) {
      const keys = Object.keys(keysObj).sort();
      if (keys.length > 15) {
        for (const k of keys.slice(0, keys.length - 15)) {
          await fetch(dbBase + '/pvt_chats/' + tid + '/' + k + '.json', { method: 'DELETE' });
        }
      }
    }
    loadPrivateMessages();
  }

  function updatePvtBadge() {
    const badge = document.getElementById('nkc-pvt-badge');
    if (!badge) return;
    if (unreadCount > 0) {
      badge.textContent = unreadCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  function injectPvtButton() {
    if (document.getElementById('nkc-pvt-floating-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'nkc-pvt-floating-btn';
    btn.style.cssText = 'position:fixed;top:12px;right:112px;width:44px;height:44px;border:1.5px solid #a855f7;border-radius:14px;background:rgba(28,16,54,0.92);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:9990;box-shadow:0 4px 14px rgba(0,0,0,0.6);padding:4px;';
    btn.innerHTML =
      '<img src="pvt-icon.png" alt="PVT" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" style="width:32px;height:32px;object-fit:contain;" />' +
      '<span style="display:none;font-size:22px;">💌</span>' +
      '<span id="nkc-pvt-badge" style="display:none;position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font-size:11px;font-weight:900;align-items:center;justify-content:center;">0</span>';

    btn.onclick = window.openPvtInbox;
    document.body.appendChild(btn);
  }

  setInterval(() => {
    injectPvtButton();
    if (activePvtPartner) loadPrivateMessages();
  }, 1500);
})();
