(function() {
  const DB_BASE = (typeof DB_URL !== 'undefined') ? DB_URL : 'https://neon-kiss-club-2-default-rtdb.firebaseio.com';

  function getMySavedFrame() {
    const me = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
    const uid = me.uid || (document.body.innerText.includes('CARSKI BOSS') ? 'boss_duki' : '');
    let f = (uid ? localStorage.getItem('nkc_frame_' + uid) : '') ||
            localStorage.getItem('nkc_my_active_frame_img') ||
            me.frame || '';

    if (!f) {
      const fId = localStorage.getItem('nkc_my_active_frame') || me.activeFrame || '';
      if (fId && typeof SHOP_CATALOG !== 'undefined') {
        const found = SHOP_CATALOG.find(x => x.id === fId);
        if (found && found.img) f = found.img;
      }
    }
    if (f && uid) localStorage.setItem('nkc_frame_' + uid, f);
    return f;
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

    try {
      const res = await fetch(DB_BASE + '/' + activeRoom + '/seats.json');
      const seatsData = await res.json();
      window.roomSeatsData = seatsData || {};

      const me = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : {};
      const myUid = me.uid || (document.body.innerText.includes('CARSKI BOSS') ? 'boss_duki' : '');
      const myFrame = getMySavedFrame();

      for (let i = 0; i < 12; i++) {
        const seatEl = document.querySelector('#screenRoom .seat[data-seat="' + i + '"]');
        if (!seatEl) continue;

        const data = seatsData ? seatsData[i] : null;

        if (data && (data.uid || data.name)) {
          if (myUid && data.uid === myUid && myFrame && data.frame !== myFrame) {
            data.frame = myFrame;
            fetch(DB_BASE + '/' + activeRoom + '/seats/' + i + '/frame.json', {
              method: 'PUT',
              body: JSON.stringify(myFrame)
            }).catch(() => {});
          }

          if (!seatEl.querySelector('img:not(.nkc-live-frame)')) {
            seatEl.classList.add('filled');
            seatEl.innerHTML =
              '<img src="' + (data.photo || '') + '" alt="" style="width:100%;height:100%;border-radius:16px;object-fit:cover;display:block;z-index:1;" />' +
              '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:rgba(15,8,34,0.92);border:1px solid #a855f7;color:#fff;font-size:10px;font-weight:900;padding:1px 6px;border-radius:7px;white-space:nowrap;z-index:5;max-width:96px;overflow:hidden;text-overflow:ellipsis;">' + (data.name || 'Igrač') + '</div>';
          }

          applyFrameToSeat(seatEl, data.frame);
        } else {
          applyFrameToSeat(seatEl, '');
          if (seatEl.classList.contains('filled')) {
            seatEl.classList.remove('filled');
            seatEl.removeAttribute('data-nkc-pcard');
            seatEl.innerHTML = '+';
          }
        }
      }
    } catch (e) {}
  }

  setInterval(syncAllSeatsAndFrames, 1200);
})();
