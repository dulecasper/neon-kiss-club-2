(function() {
  const DB_BASE = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';

  function getActiveUser() {
    let u = (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) ? currentUser : (window.currentUser || null);
    if (!u) {
      try {
        const raw = localStorage.getItem('nkc_permanent_session') || localStorage.getItem('nkc_saved_user') || localStorage.getItem('currentUser');
        u = JSON.parse(raw || 'null');
      } catch (e) {}
    }
    if (u && u.email && u.email.toLowerCase() === 'dulecasper@gmail.com') {
      u = Object.assign({}, u, { uid: 'boss_duki', name: 'CARSKI BOSS', isBoss: true });
    }
    if (!u || !u.uid) {
      let gid = sessionStorage.getItem('nkc_tab_uid');
      if (!gid) {
        gid = 'guest_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
        sessionStorage.setItem('nkc_tab_uid', gid);
      }
      u = { uid: gid, name: 'Igrač ' + gid.slice(-4), photo: '', isBoss: false };
    }
    return u;
  }

  function applyFrameToSeat(seatEl, frameUrl) {
    let existingFrame = seatEl.querySelector('.nkc-live-frame');
    if (!frameUrl) {
      if (existingFrame) existingFrame.remove();
      return;
    }
    seatEl.style.position = 'relative';
    seatEl.style.overflow = 'visible';
    if (!existingFrame) {
      existingFrame = document.createElement('img');
      existingFrame.className = 'nkc-live-frame';
      existingFrame.alt = '';
      existingFrame.style.cssText = 'position:absolute;top:50%;left:50%;width:124%;height:124%;transform:translate(-50%,-50%);pointer-events:none;z-index:4;object-fit:contain;';
      seatEl.appendChild(existingFrame);
    }
    if (existingFrame.getAttribute('data-src') !== frameUrl) {
      existingFrame.setAttribute('data-src', frameUrl);
      existingFrame.src = frameUrl;
    }
  }

  async function syncAllSeatsAndFrames() {
    const roomScreen = document.getElementById('screenRoom');
    if (!roomScreen || window.getComputedStyle(roomScreen).display === 'none') return;

    const activeRoom = window.CURRENT_ROOM_ID || 'room1';
    const me = getActiveUser();

    try {
      const res = await fetch(DB_BASE + '/' + activeRoom + '/seats.json');
      const raw = (await res.json()) || {};
      const seatsData = Array.isArray(raw) ? Object.assign({}, raw) : raw;
      window.roomSeatsData = seatsData;

      let foundMySeat = -1;
      for (let i = 0; i < 12; i++) {
        if (seatsData[i] && seatsData[i].uid === me.uid) {
          foundMySeat = i;
          break;
        }
      }

      if (foundMySeat === -1) {
        if (me.isBoss && (!seatsData[0] || seatsData[0].uid === me.uid)) {
          foundMySeat = 0;
        } else {
          for (let i = 1; i < 12; i++) {
            const s = seatsData[i];
            if (!s || !s.uid || (s.lastSeen && Date.now() - Number(s.lastSeen) > 180000)) {
              foundMySeat = i;
              break;
            }
          }
        }
        if (foundMySeat !== -1) {
          const myFrame = me.frame || localStorage.getItem('nkc_frame_' + me.uid) || (me.isBoss ? 'frames/boss.webp' : '');
          const myData = {
            uid: me.uid,
            name: me.name || 'Igrač',
            photo: me.photo || '',
            isBoss: !!me.isBoss,
            frame: myFrame,
            lastSeen: Date.now()
          };
          seatsData[foundMySeat] = myData;
          await fetch(DB_BASE + '/' + activeRoom + '/seats/' + foundMySeat + '.json', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(myData)
          });
        }
      } else {
        fetch(DB_BASE + '/' + activeRoom + '/seats/' + foundMySeat + '/lastSeen.json', {
          method: 'PUT',
          body: JSON.stringify(Date.now())
        }).catch(() => {});
      }

      for (let i = 0; i < 12; i++) {
        const seatEl = document.querySelector('#screenRoom .seat[data-seat="' + i + '"]');
        if (!seatEl) continue;

        const data = seatsData[i];
        const isActive = data && (data.uid || data.name) && (!data.lastSeen || Date.now() - Number(data.lastSeen) <= 180000);

        if (isActive) {
          const currentRenderedUid = seatEl.getAttribute('data-rendered-uid');
          if (currentRenderedUid !== String(data.uid)) {
            seatEl.setAttribute('data-rendered-uid', String(data.uid));
            seatEl.classList.add('filled');
            const avatarSrc = data.photo || 'https://ui-avatars.com' + encodeURIComponent(data.name || 'I') + '&background=6d28d9&color=fff';
            seatEl.innerHTML =
              '<img src="' + avatarSrc + '" alt="" style="width:100%;height:100%;border-radius:16px;object-fit:cover;display:block;z-index:1;" />' +
              '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:rgba(15,8,34,0.92);border:1px solid #a855f7;color:#fff;font-size:10px;font-weight:900;padding:1px 6px;border-radius:7px;white-space:nowrap;z-index:5;max-width:96px;overflow:hidden;text-overflow:ellipsis;">' + (data.name || 'Igrač') + '</div>';
          }
          applyFrameToSeat(seatEl, data.frame);
        } else {
          applyFrameToSeat(seatEl, '');
          if (seatEl.classList.contains('filled') || seatEl.getAttribute('data-rendered-uid')) {
            seatEl.classList.remove('filled');
            seatEl.removeAttribute('data-rendered-uid');
            seatEl.removeAttribute('data-nkc-pcard');
            seatEl.innerHTML = '+';
          }
        }
      }
    } catch (e) {}
  }

  setInterval(syncAllSeatsAndFrames, 1500);
})();
