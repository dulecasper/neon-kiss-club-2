(function() {
  let replyState = null; // { name, text }
  let chatHidden = false;

  function getChatUser() {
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

  function showReplyBanner(name, text) {
    replyState = { name: name, text: text };
    let banner = document.getElementById('nkc-reply-banner');
    const form = document.getElementById('chatForm');
    if (!form) return;

    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'nkc-reply-banner';
      banner.style.cssText = 'position:fixed;bottom:64px;left:12px;right:12px;max-width:450px;margin:0 auto;background:linear-gradient(90deg,#2e1065,#4c1d95);border:1.5px solid #c084fc;border-radius:12px;padding:6px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;z-index:9998;box-shadow:0 4px 16px rgba(0,0,0,0.8);color:#fff;font-size:12px;';
      document.body.appendChild(banner);
    }

    banner.style.display = 'flex';
    banner.innerHTML =
      '<div style="flex:1;min-width:0;border-left:3px solid #fde047;padding-left:8px;">' +
        '<div style="font-weight:900;color:#fde047;font-size:11px;">↩ Odgovor za ' + name + '</div>' +
        '<div style="color:#f3e8ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + text + '</div>' +
      '</div>' +
      '<button type="button" id="nkc-cancel-reply" style="width:24px;height:24px;border:none;border-radius:6px;background:rgba(0,0,0,0.4);color:#fff;font-weight:900;cursor:pointer;">✕</button>';

    document.getElementById('nkc-cancel-reply').onclick = clearReplyBanner;
    const inp = document.getElementById('chatInput');
    if (inp) inp.focus();
  }

  function clearReplyBanner() {
    replyState = null;
    const banner = document.getElementById('nkc-reply-banner');
    if (banner) banner.style.display = 'none';
  }

  async function sendNewChatMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const u = getChatUser();
    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';
    const currentReply = replyState ? { name: replyState.name, text: replyState.text } : null;

    input.value = '';
    clearReplyBanner();

    try {
      await fetch(dbBase + '/room1/chat.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: u.uid || 'guest_' + Date.now(),
          name: u.name || 'Igrač',
          photo: u.photo || document.getElementById('lobbyAvatar')?.src || '',
          level: u.level || 1,
          rankId: u.rankId || u.level || 1,
          role: u.role || '',
          isMod: Boolean(u.isMod || u.role === 'mod'),
          isBoss: Boolean(u.isBoss || u.uid === 'boss_duki'),
          frame: u.frame || '',
          replyTo: currentReply,
          text: text,
          ts: Date.now()
        })
      });
      loadNewChatMessages();
    } catch (err) {}
  }
  async function loadNewChatMessages() {
    const feed = document.getElementById('chatFeed');
    if (!feed) return;

    if (!chatHidden) {
      feed.style.setProperty('max-height', '188px', 'important');
      feed.style.setProperty('height', '188px', 'important');
      feed.style.setProperty('overflow-y', 'auto', 'important');
      feed.style.setProperty('display', 'flex', 'important');
      feed.style.setProperty('flex-direction', 'column', 'important');
      feed.style.setProperty('gap', '6px', 'important');
      feed.style.setProperty('padding', '6px 8px', 'important');
    }

    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';

    try {
      const res = await fetch(dbBase + '/room1/chat.json');
      const data = await res.json();
      const msgs = data ? Object.values(data).slice(-25) : [];
      const lastKey = msgs.length ? JSON.stringify(msgs[msgs.length - 1]) : 'empty';

      if (feed.getAttribute('data-nkc-chat') === lastKey) return;
      feed.setAttribute('data-nkc-chat', lastKey);

      feed.innerHTML = '';
      msgs.forEach(m => {
        const rId = Number(m.rankId) || Number(m.level) || 1;
        const isBossMsg = Boolean(m.isBoss || m.uid === 'boss_duki');
        const isModMsg = Boolean(m.isMod || m.role === 'mod');
        const isMysticMsg = (!isBossMsg && !isModMsg && (rId >= 16 || m.frame === 'frames/mystic.webp'));
        const isLegendMsg = (!isBossMsg && !isModMsg && !isMysticMsg && rId === 15);
        const isVipMsg = (!isBossMsg && !isModMsg && !isMysticMsg && !isLegendMsg && rId >= 5);

        let bgStyle = 'background: rgba(24, 15, 48, 0.88); border: 1px solid rgba(168, 85, 247, 0.35);';
        let badgeText = rId + ' niv.';
        let badgeBg = 'rgba(255,255,255,0.16)';

        if (isBossMsg) {
          bgStyle = 'background: linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%); border: 1.5px solid #fde047; box-shadow: 0 0 10px rgba(253, 224, 71, 0.35);';
          badgeText = '👑 BOSS';
          badgeBg = 'rgba(0, 0, 0, 0.35)';
        } else if (isModMsg) {
          bgStyle = 'background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 55%, #2563eb 100%); border: 1.5px solid #60a5fa; box-shadow: 0 0 8px rgba(96, 165, 250, 0.35);';
          badgeText = '🛡️ MOD';
          badgeBg = 'rgba(0, 0, 0, 0.3)';
        } else if (isMysticMsg) {
          bgStyle = 'background: linear-gradient(135deg, #3b0764 0%, #6d28d9 48%, #0284c7 100%); border: 1.5px solid #7dd3fc; box-shadow: 0 0 12px rgba(125, 211, 252, 0.45);';
          badgeText = '💎 MYSTIC';
          badgeBg = 'rgba(15, 23, 42, 0.45)';
        } else if (isLegendMsg) {
          bgStyle = 'background: linear-gradient(135deg, #7c2d12 0%, #c2410c 55%, #9333ea 100%); border: 1px solid #fdba74;';
          badgeText = '🔥 LEGEND';
          badgeBg = 'rgba(0, 0, 0, 0.3)';
        } else if (isVipMsg) {
          bgStyle = 'background: linear-gradient(135deg, #4c1d95 0%, #7e22ce 60%, #be185d 100%); border: 1px solid #e879f9;';
          badgeText = '⭐ VIP ' + (rId - 4);
          badgeBg = 'rgba(0, 0, 0, 0.28)';
        }

        const frameHtml = m.frame
          ? '<img src="' + m.frame + '" alt="" style="position:absolute;top:50%;left:50%;width:124%;height:124%;transform:translate(-50%,-50%);pointer-events:none;z-index:3;object-fit:contain;" />'
          : '';

        const replyHtml = (m.replyTo && m.replyTo.text)
          ? '<div style="background:rgba(0,0,0,0.35);border-left:3px solid #fde047;border-radius:6px;padding:3px 8px;margin-bottom:4px;font-size:11px;">' +
              '<div style="font-weight:900;color:#fde047;">↩ ' + (m.replyTo.name || 'Igrač') + '</div>' +
              '<div style="font-weight:700;color:#f3e8ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + m.replyTo.text + '</div>' +
            '</div>'
          : '';

        const div = document.createElement('div');
        div.style.cssText = bgStyle + 'display:flex;align-items:center;gap:14px;padding:8px 12px;border-radius:16px;min-height:66px;color:#ffffff;position:relative;overflow:visible;';

        const avBox = document.createElement('div');
        avBox.style.cssText = 'position:relative;width:54px;height:54px;min-width:54px;display:flex;align-items:center;justify-content:center;overflow:visible;cursor:pointer;';
        avBox.innerHTML = '<img src="' + (m.photo || '') + '" alt="" style="width:48px;height:48px;border-radius:12px;object-fit:cover;z-index:1;" />' + frameHtml;
        avBox.onclick = (e) => {
          e.stopPropagation();
          const u = getChatUser();
          if (m.uid === u.uid || m.name === u.name) return;
          if (typeof window.openGiftPanelFor === 'function') {
            window.openGiftPanelFor({ uid: m.uid || '', name: m.name || 'Igrač', seatIdx: -1 });
          }
        };

        const textBox = document.createElement('div');
        textBox.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;cursor:pointer;';
        textBox.innerHTML =
          replyHtml +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">' +
            '<span style="font-weight:900;font-size:14px;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.75);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (m.name || 'Igrač') + '</span>' +
            '<span style="font-size:11px;font-weight:900;padding:2px 8px;border-radius:7px;background:' + badgeBg + ';color:#ffffff;white-space:nowrap;">' + badgeText + '</span>' +
          '</div>' +
          '<div style="font-size:16px;font-weight:800;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.75);line-height:1.25;word-break:break-word;">' + (m.text || '') + '</div>';

        textBox.onclick = () => {
          showReplyBanner(m.name || 'Igrač', m.text || '');
        };

        div.appendChild(avBox);
        div.appendChild(textBox);
        feed.appendChild(div);
      });
      feed.scrollTop = feed.scrollHeight;
    } catch (e) {}
  }

  function initCustomChat() {
    const form = document.getElementById('chatForm');
    if (form && !form.getAttribute('data-nkc-bound')) {
      form.setAttribute('data-nkc-bound', '1');
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        sendNewChatMessage();
      }, true);
    }
    const sendBtn = document.querySelector('#chatForm .send-action');
    if (sendBtn && !sendBtn.getAttribute('data-nkc-bound')) {
      sendBtn.setAttribute('data-nkc-bound', '1');
      sendBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        sendNewChatMessage();
      }, true);
    }
    const toggleBtn = document.getElementById('btnToggleChat');
    const feed = document.getElementById('chatFeed');
    if (toggleBtn && feed && !toggleBtn.getAttribute('data-nkc-toggle')) {
      toggleBtn.setAttribute('data-nkc-toggle', '1');
      toggleBtn.style.transition = 'transform 0.25s ease';
      toggleBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        chatHidden = !chatHidden;
        if (chatHidden) {
          feed.style.setProperty('display', 'none', 'important');
          toggleBtn.style.transform = 'rotate(180deg)';
        } else {
          feed.style.setProperty('display', 'flex', 'important');
          feed.scrollTop = feed.scrollHeight;
          toggleBtn.style.transform = 'rotate(0deg)';
        }
      }, true);
    }
  }

  setInterval(() => {
    initCustomChat();
    loadNewChatMessages();
  }, 1500);
})();
// === AUTOMATSKO ČIŠĆENJE BAZE (ČUVA SAMO 10 ZADNJIH PORUKA) ===
(function() {
  async function trimOldChatMessages() {
    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';
    try {
      const res = await fetch(dbBase + '/room1/chat.json?shallow=true');
      const keysObj = await res.json();
      if (!keysObj) return;

      const keys = Object.keys(keysObj).sort();
      if (keys.length > 10) {
        const toDelete = keys.slice(0, keys.length - 10);
        for (const k of toDelete) {
          await fetch(dbBase + '/room1/chat/' + k + '.json', { method: 'DELETE' });
        }
      }
    } catch (e) {}
  }

  setInterval(trimOldChatMessages, 4000);
})();
if (window.location.search === '?') {
  window.history.replaceState({}, document.title, window.location.pathname);
}
document.addEventListener('submit', (e) => e.preventDefault(), true);
