(function() {
  const DB_BASE = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';
  window.CURRENT_ROOM_ID = window.CURRENT_ROOM_ID || 'room1';

  const PUBLIC_ROOMS = [
    {
      id: 'room1',
      name: '💋 Neon Kiss Klub',
      cardBg: 'linear-gradient(135deg, #ec4899, #7e22ce)',
      roomBg: "linear-gradient(rgba(7, 3, 18, 0.52), rgba(7, 3, 18, 0.62)), url('soba1 png.png') center / cover no-repeat"
    },
    {
      id: 'room2',
      name: '🔥 Vatrena Noć',
      cardBg: 'linear-gradient(135deg, #ef4444, #9a3412)',
      roomBg: 'radial-gradient(circle at 50% 32%, rgba(239, 68, 68, 0.34) 0%, rgba(124, 45, 18, 0.52) 48%, #0d0305 100%)'
    },
    {
      id: 'room3',
      name: '💎 Plavi Dijamant',
      cardBg: 'linear-gradient(135deg, #06b6d4, #1d4ed8)',
      roomBg: 'radial-gradient(circle at 50% 32%, rgba(6, 182, 212, 0.32) 0%, rgba(30, 58, 138, 0.52) 48%, #020817 100%)'
    },
    {
      id: 'room4',
      name: '👑 Carski Zlatni Salon',
      cardBg: 'linear-gradient(135deg, #f59e0b, #92400e)',
      roomBg: 'radial-gradient(circle at 50% 32%, rgba(251, 191, 36, 0.32) 0%, rgba(120, 53, 15, 0.52) 48%, #0a0602 100%)'
    }
  ];

  const VIP_ROOM_BG = 'radial-gradient(circle at 50% 30%, rgba(250, 204, 21, 0.30) 0%, rgba(107, 33, 168, 0.60) 50%, #090214 100%)';

  const immediateStyle = document.createElement('style');
  immediateStyle.textContent = '#btnEnterRoom { display: none !important; } body:not(:has(#screenRoom.active)) .bottom-chat-wrapper { display: none !important; }';
  document.head.appendChild(immediateStyle);

  function getUserObj() {
    let u = (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) ? currentUser : null;
    if (!u) {
      try { u = JSON.parse(localStorage.getItem('nkc_saved_user') || 'null'); } catch (e) {}
    }
    const lCoins = document.getElementById('lobbyCoins');
    const lName  = document.getElementById('lobbyName');
    const isScreenBoss = (lCoins && lCoins.textContent.includes('∞')) || (lName && lName.textContent.toUpperCase().includes('BOSS'));
    if (isScreenBoss) {
      u = Object.assign({}, u || {}, {
        uid: 'boss_duki',
        name: 'CARSKI BOSS',
        email: 'dulecasper@gmail.com',
        isBoss: true,
        coins: 999999
      });
    }
    return u;
  }

  function isVip8OrHigher(u) {
    const lCoins = document.getElementById('lobbyCoins');
    const lName  = document.getElementById('lobbyName');
    if ((lCoins && lCoins.textContent.includes('∞')) || (lName && lName.textContent.toUpperCase().includes('BOSS'))) {
      return true;
    }
    if (!u) return false;
    if (u.isBoss || u.uid === 'boss_duki' || (u.email && u.email.toLowerCase() === 'dulecasper@gmail.com')) return true;
    if (u.isMod || u.role === 'mod') return true;
    const rId = Number(u.rankId) || Number(u.level) || 1;
    return rId >= 12;
  }

  function applyRoomTheme(roomId) {
    const room = document.getElementById('screenRoom');
    if (!room) return;
    const found = PUBLIC_ROOMS.find(r => r.id === roomId);
    const bg = roomId.startsWith('vip_') ? VIP_ROOM_BG : (found ? found.roomBg : PUBLIC_ROOMS[0].roomBg);
    room.style.setProperty('background', bg, 'important');

    const albumBar = room.querySelector('.album-bar span');
    if (albumBar) {
      albumBar.textContent = roomId.startsWith('vip_')
        ? '👑 Privatni VIP Apartman'
        : (found ? found.name : '💋 Neon Kiss Klub');
    }
  }

  async function enterSelectedRoom(roomId, vipCodeLabel) {
    window.CURRENT_ROOM_ID = roomId;
    window.lastProcessedSpinTs = 0;
    window.isSpinningNow = false;

    const feed = document.getElementById('chatFeed');
    if (feed) {
      feed.removeAttribute('data-nkc-chat');
      feed.removeAttribute('data-last-msg');
      feed.textContent = '';
    }

    let codeBanner = document.getElementById('nkc-vip-code-pill');
    if (vipCodeLabel) {
      if (!codeBanner) {
        codeBanner = document.createElement('div');
        codeBanner.id = 'nkc-vip-code-pill';
        codeBanner.style.cssText = 'position:fixed;top:48px;right:10px;background:linear-gradient(135deg,#78350f,#b45309);border:1.5px solid #fde047;color:#fff;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:900;z-index:9000;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.7);';
        document.body.appendChild(codeBanner);
      }
      codeBanner.style.display = 'block';
      codeBanner.textContent = '🔑 VIP Pozivnica: ' + vipCodeLabel + ' (kopiraj)';
      codeBanner.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(vipCodeLabel);
        codeBanner.textContent = '✅ Kopirano: ' + vipCodeLabel;
        setTimeout(() => { codeBanner.textContent = '🔑 VIP Pozivnica: ' + vipCodeLabel + ' (kopiraj)'; }, 2000);
      };
    } else if (codeBanner) {
      codeBanner.style.display = 'none';
    }

    const modal = document.getElementById('nkc-vip-room-modal');
    if (modal) modal.remove();

    const lobby = document.getElementById('screenLobby');
    const room = document.getElementById('screenRoom');
    if (lobby) {
      lobby.classList.remove('active');
      lobby.style.display = 'none';
    }
    if (room) {
      room.style.display = 'flex';
      room.classList.add('active');
    }

    applyRoomTheme(roomId);

    if (typeof enterRoomHandler === 'function') {
      await enterRoomHandler();
    } else if (typeof syncRoom === 'function') {
      await syncRoom();
    }
  }

  function renderPublicRoomsOnProfile() {
    const targetWrap = document.getElementById('myProfileMainActions');
    if (!targetWrap || document.getElementById('nkc-profile-rooms-box')) return;

    const container = document.createElement('div');
    container.id = 'nkc-profile-rooms-box';
    container.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;';

    const label = document.createElement('div');
    label.style.cssText = 'font-size:12px;font-weight:900;color:#4c1d95;text-transform:uppercase;letter-spacing:0.5px;';
    label.textContent = '🍾 Izaberi sobu za igru:';
    container.appendChild(label);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';

    PUBLIC_ROOMS.forEach(r => {
      const card = document.createElement('button');
      card.type = 'button';
      card.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:10px 12px;border-radius:14px;background:' + r.cardBg + ';color:#ffffff;border:none;box-shadow:0 4px 12px rgba(0,0,0,0.28);cursor:pointer;text-align:left;';

      const title = document.createElement('div');
      title.style.cssText = 'font-weight:900;font-size:13px;line-height:1.2;margin-bottom:4px;';
      title.textContent = r.name;

      const badge = document.createElement('span');
      badge.id = 'nkc-prof-cnt-' + r.id;
      badge.style.cssText = 'font-size:11px;font-weight:800;background:rgba(0,0,0,0.35);padding:2px 8px;border-radius:8px;color:#fde047;';
      badge.textContent = '👥 .../12';

      card.appendChild(title);
      card.appendChild(badge);
      card.onclick = () => enterSelectedRoom(r.id, null);
      grid.appendChild(card);
    });

    container.appendChild(grid);

    const vipOpenBtn = document.createElement('button');
    vipOpenBtn.type = 'button';
    vipOpenBtn.style.cssText = 'width:100%;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,#78350f,#b45309);border:1.5px solid #fde047;color:#ffffff;font-weight:900;font-size:13px;cursor:pointer;margin-top:2px;';
    vipOpenBtn.textContent = '👑 Privatni VIP Apartman (Pozivnica / VIP 8+)';
    vipOpenBtn.onclick = openPrivateVipModal;

    container.appendChild(vipOpenBtn);
    targetWrap.appendChild(container);
  }

  function openPrivateVipModal() {
    if (document.getElementById('nkc-vip-room-modal')) return;
    const u = getUserObj();

    const overlay = document.createElement('div');
    overlay.id = 'nkc-vip-room-modal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(9,3,20,0.92);backdrop-filter:blur(6px);z-index:10200;display:flex;align-items:center;justify-content:center;padding:14px;';

    const box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:400px;background:linear-gradient(180deg,#1e103c,#120826);border:2px solid #f59e0b;border-radius:22px;padding:18px;box-shadow:0 16px 40px rgba(0,0,0,0.9);color:#fff;';

    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;';

    const hTitle = document.createElement('div');
    hTitle.style.cssText = 'font-size:17px;font-weight:900;color:#fde047;';
    hTitle.textContent = '🔒 Privatna VIP soba';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'width:30px;height:30px;border:none;border-radius:10px;background:#dc2626;color:#fff;font-weight:900;cursor:pointer;';
    closeBtn.onclick = () => overlay.remove();

    topRow.appendChild(hTitle);
    topRow.appendChild(closeBtn);
    box.appendChild(topRow);

    const joinLabel = document.createElement('div');
    joinLabel.style.cssText = 'font-size:12px;font-weight:800;color:#e9d5ff;margin-bottom:6px;';
    joinLabel.textContent = 'Imaš pozivnicu? Unesi kod da uđeš u privatnu sobu:';
    box.appendChild(joinLabel);

    const joinRow = document.createElement('div');
    joinRow.style.cssText = 'display:flex;gap:6px;margin-bottom:10px;';

    const codeInp = document.createElement('input');
    codeInp.type = 'text';
    codeInp.placeholder = 'Kod pozivnice (npr. 4829)';
    codeInp.style.cssText = 'flex:1;padding:10px;border-radius:10px;border:1px solid #f59e0b;background:#16082c;color:#fff;font-size:13px;outline:none;';

    const joinBtn = document.createElement('button');
    joinBtn.type = 'button';
    joinBtn.textContent = 'Uđi';
    joinBtn.style.cssText = 'padding:10px 16px;border:none;border-radius:10px;background:#16a34a;color:#fff;font-weight:900;font-size:13px;cursor:pointer;';

    const msgEl = document.createElement('div');
    msgEl.style.cssText = 'font-size:12px;font-weight:800;color:#fca5a5;margin-bottom:10px;display:none;';

    joinBtn.onclick = async () => {
      const code = codeInp.value.trim().toUpperCase().replace('VIP-', '');
      if (!code) return;
      msgEl.style.display = 'none';
      try {
        const res = await fetch(DB_BASE + '/vipInvites/' + code + '.json');
        const info = await res.json();
        if (!info || !info.roomId) {
          msgEl.textContent = '❌ Neispravan kod pozivnice! Ulazak je dozvoljen samo uz važeću pozivnicu.';
          msgEl.style.display = 'block';
          return;
        }
        enterSelectedRoom(info.roomId, code);
      } catch (e) {}
    };

    joinRow.appendChild(codeInp);
    joinRow.appendChild(joinBtn);
    box.appendChild(joinRow);
    box.appendChild(msgEl);

    const divider = document.createElement('div');
    divider.style.cssText = 'height:1px;background:rgba(255,255,255,0.15);margin:12px 0;';
    box.appendChild(divider);

    const canCreate = isVip8OrHigher(u);
    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.style.cssText = canCreate
      ? 'width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#000;font-weight:900;font-size:13px;cursor:pointer;'
      : 'width:100%;padding:11px;border:1px solid #64748b;border-radius:12px;background:#1e293b;color:#94a3b8;font-weight:800;font-size:12px;cursor:not-allowed;';

        createBtn.textContent = canCreate
      ? '👑 Napravi novu VIP sobu (Besplatno za VIP 8+)'
      : '🔒 Kreiranje VIP sobe dostupno je od VIP 8';

    if (canCreate) {
      createBtn.onclick = async () => {
        createBtn.disabled = true;
        createBtn.textContent = 'Otvaranje VIP sobe...';

        const code = String(Math.floor(1000 + Math.random() * 9000));


        const code = String(Math.floor(1000 + Math.random() * 9000));
        const vipRoomId = 'vip_' + code;

        await fetch(DB_BASE + '/vipInvites/' + code + '.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomId: vipRoomId,
            ownerUid: u.uid,
            ownerName: u.name || 'VIP Igrač',
            createdAt: Date.now()
          })
        });

        enterSelectedRoom(vipRoomId, code);
      };
    }

    box.appendChild(createBtn);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  async function refreshProfileRoomCounts() {
    renderPublicRoomsOnProfile();
    const lobby = document.getElementById('screenLobby');
    if (!lobby || window.getComputedStyle(lobby).display === 'none') return;

    for (const r of PUBLIC_ROOMS) {
      try {
        const res = await fetch(DB_BASE + '/' + r.id + '/seats.json');
        const seats = (await res.json()) || {};
        const cnt = Object.values(seats).filter(s => s && s.name && s.lastSeen && (Date.now() - Number(s.lastSeen) <= 45000)).length;
        const el = document.getElementById('nkc-prof-cnt-' + r.id);
        if (el) el.textContent = '👥 ' + cnt + '/12';
      } catch (e) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderPublicRoomsOnProfile);
  } else {
    renderPublicRoomsOnProfile();
  }
  setInterval(refreshProfileRoomCounts, 2000);

  // Povratak na Profil iz sobe
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.id === 'btnExitRoom' || btn.textContent.includes('Nazad')) {
      const codeBanner = document.getElementById('nkc-vip-code-pill');
      if (codeBanner) codeBanner.style.display = 'none';
      const room = document.getElementById('screenRoom');
      const lobby = document.getElementById('screenLobby');
      if (room) {
        room.classList.remove('active');
        room.style.display = 'none';
      }
      if (lobby) {
        lobby.style.display = 'block';
        lobby.classList.add('active');
      }
    }
  }, true);
})();
