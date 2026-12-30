(function() {
  let replyState = null;
  let chatHidden = true;
  let lastSeenTs = Date.now();
  let unreadCount = 0;

  const styleTag = document.createElement('style');
  styleTag.id = 'nkc-chat-hide-style';
  styleTag.textContent = '#chatFeed.nkc-collapsed { display: none !important; }';
  document.head.appendChild(styleTag);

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

  function applyChatState() {
    const feed = document.getElementById('chatFeed');
    const toggleBtn = document.getElementById('btnToggleChat');

    if (feed) {
      if (chatHidden) {
        feed.classList.add('nkc-collapsed');
        feed.style.setProperty('display', 'none', 'important');
      } else {
        feed.classList.remove('nkc-collapsed');
        feed.style.setProperty('max-height', '188px', 'important');
        feed.style.setProperty('height', '188px', 'important');
        feed.style.setProperty('overflow-y', 'auto', 'important');
        feed.style.setProperty('display', 'flex', 'important');
        feed.style.setProperty('flex-direction', 'column', 'important');
        feed.style.setProperty('gap', '6px', 'important');
        feed.style.setProperty('padding', '6px 8px', 'important');
      }
    }

    if (toggleBtn) {
      toggleBtn.style.transition = 'transform 0.25s ease';
      toggleBtn.style.transform = chatHidden ? 'rotate(180deg)' : 'rotate(0deg)';
    }
  }
  function showReplyBanner(name, text) {
    replyState = { name: name, text: text };
    chatHidden = false;
    applyChatState();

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
    banner.textContent = '';

    const leftWrap = document.createElement('div');
    leftWrap.style.cssText = 'flex:1;min-width:0;border-left:3px solid #fde047;padding-left:8px;';

    const titleEl = document.createElement('div');
    titleEl.style.cssText = 'font-weight:900;color:#fde047;font-size:11px;';
    titleEl.textContent = '↩ Odgovor za ' + name;

    const msgEl = document.createElement('div');
    msgEl.style.cssText = 'color:#f3e8ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    msgEl.textContent = text;

    leftWrap.appendChild(titleEl);
    leftWrap.appendChild(msgEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.id = 'nkc-cancel-reply';
    closeBtn.style.cssText = 'width:24px;height:24px;border:none;border-radius:6px;background:rgba(0,0,0,0.4);color:#fff;font-weight:900;cursor:pointer;';
    closeBtn.textContent = '✕';
    closeBtn.onclick = clearReplyBanner;

    banner.appendChild(leftWrap);
    banner.appendChild(closeBtn);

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
    chatHidden = false;
    applyChatState();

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

    applyChatState();

    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebasedatabase.app';

    try {
      const res = await fetch(dbBase + '/room1/chat.json');
      const data = await res.json();
      const msgs = data ? Object.values(data).slice(-25) : [];
      const lastKey = msgs.length ? JSON.stringify(msgs[msgs.length - 1]) : 'empty';

      if (feed.getAttribute('data-nkc-chat') === lastKey) return;
      feed.setAttribute('data-nkc-chat', lastKey);

      feed.textContent = '';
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

        const div = document.createElement('div');
        div.style.cssText = bgStyle + 'display:flex;align-items:center;gap:14px;padding:8px 12px;border-radius:16px;min-height:66px;color:#ffffff;position:relative;overflow:visible;';

        const avBox = document.createElement('div');
        avBox.style.cssText = 'position:relative;width:54px;height:54px;min-width:54px;display:flex;align-items:center;justify-content:center;overflow:visible;cursor:pointer;';

        const avImg = document.createElement('img');
        avImg.src = m.photo || '';
        avImg.alt = '';
        avImg.style.cssText = 'width:48px;height:48px;border-radius:12px;object-fit:cover;z-index:1;';
        avBox.appendChild(avImg);

        if (m.frame) {
          const frImg = document.createElement('img');
          frImg.src = m.frame;
          frImg.alt = '';
          frImg.style.cssText = 'position:absolute;top:50%;left:50%;width:124%;height:124%;transform:translate(-50%,-50%);pointer-events:none;z-index:3;object-fit:contain;';
          avBox.appendChild(frImg);
        }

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

        if (m.replyTo && m.replyTo.text) {
          const repBox = document.createElement('div');
          repBox.style.cssText = 'background:rgba(0,0,0,0.35);border-left:3px solid #fde047;border-radius:6px;padding:3px 8px;margin-bottom:4px;font-size:11px;';

          const repName = document.createElement('div');
          repName.style.cssText = 'font-weight:900;color:#fde047;';
          repName.textContent = '↩ ' + (m.replyTo.name || 'Igrač');

          const repTxt = document.createElement('div');
          repTxt.style.cssText = 'font-weight:700;color:#f3e8ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
          repTxt.textContent = m.replyTo.text;

          repBox.appendChild(repName);
          repBox.appendChild(repTxt);
          textBox.appendChild(repBox);
        }

        const headerRow = document.createElement('div');
        headerRow.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:3px;';

        const nameSpan = document.createElement('span');
        nameSpan.style.cssText = 'font-weight:900;font-size:14px;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.75);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
        nameSpan.textContent = m.name || 'Igrač';

        const badgeSpan = document.createElement('span');
        badgeSpan.style.cssText = 'font-size:11px;font-weight:900;padding:2px 8px;border-radius:7px;background:' + badgeBg + ';color:#ffffff;white-space:nowrap;';
        badgeSpan.textContent = badgeText;

        headerRow.appendChild(nameSpan);
        headerRow.appendChild(badgeSpan);

        const bodyRow = document.createElement('div');
        bodyRow.style.cssText = 'font-size:16px;font-weight:800;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.75);line-height:1.25;word-break:break-word;';
        bodyRow.textContent = m.text || '';

        textBox.appendChild(headerRow);
        textBox.appendChild(bodyRow);

        textBox.onclick = () => {
          showReplyBanner(m.name || 'Igrač', m.text || '');
        };

        div.appendChild(avBox);
        div.appendChild(textBox);
        feed.appendChild(div);
      });

      if (!chatHidden) {
        feed.scrollTop = feed.scrollHeight;
      }
    } catch (e) {}
  }

  function initCustomChat() {
    applyChatState();

    const form = document.getElementById('chatForm');
    if (form && !form.getAttribute('data-nkc-bound')) {
      form.setAttribute('data-nkc-bound', '1');
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        sendNewChatMessage();
      }, true);
    }

    const input = document.getElementById('chatInput');
    if (input && !input.getAttribute('data-nkc-focus')) {
      input.setAttribute('data-nkc-focus', '1');
      input.addEventListener('focus', function() {
        chatHidden = false;
        applyChatState();
      });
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
    if (toggleBtn && !toggleBtn.getAttribute('data-nkc-toggle')) {
      toggleBtn.setAttribute('data-nkc-toggle', '1');
      toggleBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        chatHidden = !chatHidden;
        applyChatState();
        if (!chatHidden) {
          const feed = document.getElementById('chatFeed');
          if (feed) feed.scrollTop = feed.scrollHeight;
        }
      }, true);
    }

    if (!document.body.getAttribute('data-nkc-outside-click')) {
      document.body.setAttribute('data-nkc-outside-click', '1');
      document.addEventListener('click', function(e) {
        if (chatHidden) return;
        const cFeed = document.getElementById('chatFeed');
        const cForm = document.getElementById('chatForm');
        const cBtn = document.getElementById('btnToggleChat');
        const cReply = document.getElementById('nkc-reply-banner');

        const clickedInside =
          (cFeed && cFeed.contains(e.target)) ||
          (cForm && cForm.contains(e.target)) ||
          (cBtn && cBtn.contains(e.target)) ||
          (cReply && cReply.contains(e.target));

        if (!clickedInside) {
          chatHidden = true;
          applyChatState();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomChat);
  } else {
    initCustomChat();
  }

  setInterval(() => {
    initCustomChat();
    loadNewChatMessages();
  }, 1500);
})();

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

  // === CRVENI BEDŽ ZA NEPROČITANE PORUKE ===
(function() {
  let seenTs = Date.now();

  function updateUnreadBadge(count) {
    const btn = document.getElementById('btnToggleChat');
    if (!btn) return;
    btn.style.position = 'relative';
    btn.style.overflow = 'visible';

    let badge = document.getElementById('nkc-chat-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'nkc-chat-badge';
      badge.style.cssText = 'position:absolute;bottom:-6px;left:-6px;transform:rotate(180deg);min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;border:1.5px solid #ffffff;color:#ffffff;font-size:11px;font-weight:900;display:none;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.6);z-index:9999;pointer-events:none;';

      btn.appendChild(badge);
    }

    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  setInterval(async () => {
    const feed = document.getElementById('chatFeed');
    const isClosed = !feed || feed.classList.contains('nkc-collapsed') || feed.style.display === 'none';

    const dbBase = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://firebaseio.com';
    try {
      const res = await fetch(dbBase + '/room1/chat.json');
      const data = await res.json();
      const msgs = data ? Object.values(data) : [];

      if (!isClosed) {
        if (msgs.length) seenTs = Math.max(seenTs, Number(msgs[msgs.length - 1].ts) || 0);
        updateUnreadBadge(0);
        return;
      }

      const unread = msgs.filter(m => (Number(m.ts) || 0) > seenTs).length;
      updateUnreadBadge(unread);
    } catch (e) {}
  }, 1500);
})();
// === TABLET / POLOŽENI EKRAN (LANDSCAPE) FIX ===
(function() {
  const tabletStyle = document.createElement('style');
  tabletStyle.textContent = `
    /* Sakrij donju traku četa kada igrač NIJE u sobi (npr. na profilu) */
    body:not(:has(#screenRoom.active)) .bottom-chat-wrapper {
      display: none !important;
    }

    @media screen and (orientation: landscape) and (min-width: 700px) {
      /* Zaključaj skrolovanje SAMO kada je aktivna soba, a dozvoli na profilu */
      body:has(#screenRoom.active) {
        height: 100dvh !important;
        max-height: 100dvh !important;
        overflow: hidden !important;
      }
      body:not(:has(#screenRoom.active)) {
        height: auto !important;
        min-height: 100dvh !important;
        overflow-y: auto !important;
      }
      #screenLobby {
        height: auto !important;
        min-height: 100dvh !important;
        overflow-y: auto !important;
        padding-bottom: 30px !important;
      }
      .bottom-chat-wrapper {
        position: fixed !important;
        bottom: 8px !important;
        left: 0 !important;
        right: 0 !important;
        margin: 0 auto !important;
        width: 92% !important;
        max-width: 560px !important;
        transform: none !important;
      }
      #chatForm {
        width: 100% !important;
        max-width: 100% !important;
        display: flex !important;
        align-items: center !important;
      }
      #chatForm .input-wrap {
        flex: 1 !important;
        min-width: 140px !important;
      }
      #screenRoom > div:has(.seat) {
        transform: scale(0.78) !important;
        transform-origin: top center !important;
        margin: -6px auto 0 auto !important;
        gap: 6px !important;
        column-gap: 6px !important;
        justify-content: center !important;
      }
    }
  `;
  document.head.appendChild(tabletStyle);
})();


