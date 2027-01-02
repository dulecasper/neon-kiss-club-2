const FIREBASE_RTDB_URL = 'https://neon-kiss-club-2-default-rtdb.firebaseio.com/';

let currentBottleDeg = 0;
let lastGiftTs = 0;

function getActiveRoomId() {
  return window.CURRENT_ROOM_ID || 'room1';
}

function getSafeCurrentUser() {
  if (typeof currentUser !== "undefined" && currentUser && currentUser.uid) {
    return currentUser;
  }
  try {
    const saved = JSON.parse(localStorage.getItem("nkc_permanent_session") || localStorage.getItem("nkc_saved_user") || "null");
    if (saved && saved.uid) {
      window.currentUser = saved;
      return saved;
    }
  } catch (e) {}
  let guestId = sessionStorage.getItem("nkc_guest_uid");
  if (!guestId) {
    guestId = "guest_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    sessionStorage.setItem("nkc_guest_uid", guestId);
  }
  const fallback = {
    uid: guestId,
    name: (typeof currentUser !== "undefined" && currentUser?.name) ? currentUser.name : "Gost",
    photo: (typeof currentUser !== "undefined" && currentUser?.photo) ? currentUser.photo : "",
    coins: 0,
    hearts: 0,
    diamonds: 0
  };
  window.currentUser = fallback;
  return fallback;
}

async function isUserBannedNow(uid) {
  if (!uid || uid === 'boss_duki') return false;
  try {
    const res = await fetch(`${FIREBASE_RTDB_URL}/bannedUsers/${uid}.json`);
    const ban = await res.json();
    if (ban && (ban.until === "permanent" || Number(ban.until) > Date.now())) {
      return ban;
    }
  } catch (e) {}
  return false;
}

async function removeUserFromSeats(uid) {
  if (!uid) return;
  const rId = getActiveRoomId();
  try {
    const res = await fetch(`${FIREBASE_RTDB_URL}/${rId}/seats.json`);
    const seats = (await res.json()) || {};
    for (const idx of Object.keys(seats)) {
      if (seats[idx] && seats[idx].uid === uid) {
        await fetch(`${FIREBASE_RTDB_URL}/${rId}/seats/${idx}.json`, { method: "DELETE" });
      }
    }
  } catch (e) {}
}

async function enterRoomHandler() {
  const user = getSafeCurrentUser();
  const rId = getActiveRoomId();

  if (!user.isBoss) {
    const banned = await isUserBannedNow(user.uid);
    if (banned) {
      alert("🚫 Pristup sobi ti je zabranjen jer si banovan!");
      return;
    }
  }

  let freshRank = Number(user.rankId) || Number(user.level) || 1;
  let freshWarnings = Number(user.warnings) || 0;
  try {
    const pRes = await fetch(`${FIREBASE_RTDB_URL}/players/${user.uid}.json`);
    const pDb = await pRes.json();
    if (pDb) {
      if (pDb.rankId !== undefined) freshRank = Number(pDb.rankId) || 1;
      if (pDb.warnings !== undefined) freshWarnings = Number(pDb.warnings) || 0;
      if (pDb.coins !== undefined && !user.isBoss) user.coins = Number(pDb.coins);
      user.rankId = freshRank;
      user.level = freshRank;
      user.warnings = freshWarnings;
      user.isMod = (freshRank === 15);
    }
  } catch (e) {}

  await removeUserFromSeats(user.uid);

  const hc = document.getElementById("hudCoins");
  const hh = document.getElementById("hudHearts");
  const hd = document.getElementById("hudDiamonds");
  if (hc) hc.textContent = user.isBoss ? "∞" : Number(user.coins || 0).toLocaleString("sr-RS");
  if (hh) hh.textContent = user.isBoss ? "∞" : Number(user.hearts || 0).toLocaleString("sr-RS");
  if (hd) hd.textContent = user.isBoss ? "∞" : Number(user.diamonds || 0).toLocaleString("sr-RS");

  const res = await fetch(`${FIREBASE_RTDB_URL}/${rId}/seats.json`);
  const seats = (await res.json()) || {};

  for (const idx of Object.keys(seats)) {
    if (seats[idx] && (!seats[idx].lastSeen || Date.now() - Number(seats[idx].lastSeen) > 45000)) {
      delete seats[idx];
      await fetch(`${FIREBASE_RTDB_URL}/${rId}/seats/${idx}.json`, { method: "DELETE" });
    }
  }

  let mySeat = user.isBoss ? 0 : -1;
  if (mySeat === -1) {
    for (let i = 1; i < 12; i++) {
      if (!seats[i]) {
        mySeat = i;
        break;
      }
    }
  }

  if (mySeat !== -1) {
    window.mySeatIndex = mySeat;
    const izabraniRam = user.frame || localStorage.getItem("nkc_frame_" + user.uid) || (user.isBoss ? "frames/boss.webp" : "");
    await fetch(`${FIREBASE_RTDB_URL}/${rId}/seats/${mySeat}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: user.uid,
        name: user.name || "Igrač",
        photo: user.photo || "",
        isBoss: !!user.isBoss,
        isMod: (freshRank === 15),
        rankId: freshRank,
        level: freshRank,
        warnings: freshWarnings,
        frame: izabraniRam,
        hearts: user.isBoss ? "∞" : (user.hearts || 0),
        lastSeen: Date.now()
      })
    });
  }

  if (typeof showScreen === "function") {
    showScreen("screenRoom");
  }
  syncRoom();
}

document.querySelectorAll("button").forEach(btn => {
  if (btn.id === "btnEnterRoom" || btn.textContent.includes("Uđi u sobu")) {
    btn.onclick = enterRoomHandler;
  }
});

const exitBtn = document.getElementById("btnExitRoom");
if (exitBtn) {
  exitBtn.onclick = async () => {
    const user = getSafeCurrentUser();
    if (user) {
      await removeUserFromSeats(user.uid);
    }
    window.mySeatIndex = undefined;
    if (typeof showScreen === "function") {
      showScreen("screenLobby");
    }
  };
}
async function syncRoom() {
  const roomScreen = document.getElementById("screenRoom");
  if (!roomScreen || !roomScreen.classList.contains("active")) return;

  const user = getSafeCurrentUser();
  const rId = getActiveRoomId();

  try {
    if (user && !user.isBoss) {
      const banned = await isUserBannedNow(user.uid);
      if (banned) {
        await removeUserFromSeats(user.uid);
        window.mySeatIndex = undefined;
        if (typeof showScreen === "function") showScreen("screenLobby");
        return;
      }
    }

    if (user && window.mySeatIndex !== undefined) {
      fetch(`${FIREBASE_RTDB_URL}/${rId}/seats/${window.mySeatIndex}/lastSeen.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Date.now())
      });
    }

    const [roomRes, playersRes, bannedRes] = await Promise.all([
      fetch(`${FIREBASE_RTDB_URL}/${rId}.json`),
      fetch(`${FIREBASE_RTDB_URL}/players.json`),
      fetch(`${FIREBASE_RTDB_URL}/bannedUsers.json`)
    ]);

    const room = (await roomRes.json()) || {};
    const allPlayers = (await playersRes.json()) || {};
    const bannedUsers = (await bannedRes.json()) || {};
    const seats = room.seats || {};
    window.roomSeatsData = seats;

    document.querySelectorAll('#screenRoom .seat').forEach(seatEl => {
      const idx = seatEl.getAttribute('data-seat');
      const p = seats[idx];
      if (!p || !p.name) {
        if (seatEl.dataset.renderedUid) {
          seatEl.innerHTML = '';
          delete seatEl.dataset.renderedUid;
          seatEl.classList.remove('occupied', 'filled');
        }
        return;
      }

      const dbPlayer = (p.uid && allPlayers[p.uid]) ? allPlayers[p.uid] : {};
      const liveRank = Number(dbPlayer.rankId ?? p.rankId ?? p.level ?? 1) || 1;
      const liveWarnings = Math.min(3, Math.max(0, Number(dbPlayer.warnings ?? p.warnings ?? 0) || 0));
      const isMod = (liveRank === 15 || !!p.isMod);

      const uBan = p.uid ? bannedUsers[p.uid] : null;
      const isTargetBanned = uBan && (uBan.until === "permanent" || Number(uBan.until) > Date.now());
      if (!p.isBoss && isTargetBanned) {
        fetch(`${FIREBASE_RTDB_URL}/${rId}/seats/${idx}.json`, { method: "DELETE" });
        seatEl.innerHTML = '';
        delete seatEl.dataset.renderedUid;
        seatEl.classList.remove('occupied', 'filled');
        return;
      }

      p.rankId = liveRank;
      p.level = liveRank;
      p.warnings = liveWarnings;
      p.isMod = isMod;

      const stateKey = p.uid + '_' + (p.photo || '') + '_' + (p.frame || '') + '_' + (p.hearts || 0) + '_' + liveRank + '_' + liveWarnings;
      if (seatEl.dataset.renderedUid === stateKey) return;
      seatEl.dataset.renderedUid = stateKey;
      seatEl.classList.add('occupied', 'filled');

      let warnDotsHtml = '';
      if (liveWarnings > 0) {
        let dots = '';
        for (let w = 0; w < liveWarnings; w++) {
          dots += '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#ef4444;border:1.5px solid #ffffff;box-shadow:0 0 8px #ef4444;"></span>';
        }
        warnDotsHtml = '<div style="position:absolute;top:4px;left:4px;display:flex;align-items:center;gap:3px;background:rgba(15,5,36,0.88);padding:2px 6px;border-radius:999px;border:1px solid #ef4444;z-index:5;">' + dots + '</div>';
      }

      const roleIcon = p.isBoss ? '👑 ' : (isMod ? '🛡️ ' : '');
      const borderColor = p.isBoss ? '#fde047' : (isMod ? '#38bdf8' : '#ec4899');
      const frameHtml = p.frame ? '<img src="' + p.frame + '" style="position:absolute;inset:-12%;width:124%;height:124%;object-fit:contain;pointer-events:none;z-index:3;" />' : '';
      const heartsText = p.isBoss ? '∞' : (p.hearts || 0);

      seatEl.innerHTML =
        '<div class="seat-card" style="position:relative;width:100%;height:100%;border-radius:16px;overflow:visible;display:flex;flex-direction:column;align-items:center;justify-content:center;">' +
          '<img src="' + (p.photo || 'ai-icon.png') + '" alt="' + p.name + '" style="width:100%;height:100%;object-fit:cover;border-radius:16px;border:2px solid ' + borderColor + ';" />' +
          frameHtml +
          warnDotsHtml +
          '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:rgba(15,5,36,0.92);border:1px solid ' + borderColor + ';color:#fff;font-size:10px;font-weight:900;padding:1px 6px;border-radius:8px;white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis;z-index:4;">' +
            roleIcon + p.name +
          '</div>' +
          '<div style="position:absolute;top:4px;right:4px;background:rgba(0,0,0,0.65);color:#fda4af;font-size:9px;font-weight:900;padding:1px 5px;border-radius:6px;z-index:4;">' +
            '❤️ ' + heartsText +
          '</div>' +
        '</div>';
    });
    for (const idx of Object.keys(seats)) {
      const p = seats[idx];
      if (p && (!p.lastSeen || Date.now() - Number(p.lastSeen) > 45000)) {
        delete seats[idx];
        fetch(`${FIREBASE_RTDB_URL}/${rId}/seats/${idx}.json`, { method: "DELETE" });
      }
    }

    const activePlayers = Object.values(seats).filter(p => p && p.name);
    const statusEl = document.getElementById("tableStatusText");

    if (activePlayers.length < 2) {
      if (statusEl) statusEl.textContent = "Čekaju se igrači (2+)...";
    } else {
      const lastTs = (room.bottle && room.bottle.ts) ? Number(room.bottle.ts) : 0;
      const elapsed = Date.now() - lastTs;

      if ((elapsed < 0 || elapsed >= 7000) && user && !window.isSpinningNow) {
        window.isSpinningNow = true;
        setTimeout(() => {
          spinBottleAction(user.name).finally(() => {
            setTimeout(() => { window.isSpinningNow = false; }, 3000);
          });
        }, Math.floor(Math.random() * 500));
      }
    }

    if (room.bottle && room.bottle.ts && room.bottle.ts !== window.lastProcessedSpinTs) {
      window.lastProcessedSpinTs = room.bottle.ts;
      currentBottleDeg = Number(room.bottle.deg) || 0;

      const bottleEl = document.getElementById("bottleSpinner");
      if (bottleEl) {
        bottleEl.style.webkitTransform = "rotate(" + currentBottleDeg + "deg)";
        bottleEl.style.transform = "rotate(" + currentBottleDeg + "deg)";
      }
      if (statusEl) {
        statusEl.textContent = room.bottle.spinner + " vrti flašu...";
      }

      document.querySelectorAll("#screenRoom .seat").forEach(s => s.classList.remove("bottle-target"));

      const targetSeat = room.bottle.targetSeat;
      const targetName = room.bottle.targetName;
      setTimeout(() => {
        if (targetSeat !== undefined) {
          const targetEl = document.querySelector('#screenRoom .seat[data-seat="' + targetSeat + '"]');
          if (targetEl) targetEl.classList.add("bottle-target");
          if (statusEl) {
            statusEl.textContent = "Snop pokazuje na: " + targetName + " 💋";
          }
        }
      }, 2400);
    }

    if (room.giftEvent && room.giftEvent.ts > lastGiftTs && Date.now() - room.giftEvent.ts < 5000) {
      lastGiftTs = room.giftEvent.ts;
      triggerGiftAnimation(room.giftEvent.emoji || "🧁");
    }
  } catch (e) {}
}

setInterval(syncRoom, 2000);

const SEAT_ANGLES = {
  0: 315, 1: 342, 2: 18,  3: 45,
  4: 288,                 5: 72,
  6: 252,                 7: 108,
  8: 225, 9: 198, 10: 162, 11: 135
};

async function spinBottleAction(spinnerName) {
  const user = getSafeCurrentUser();
  if (!user) return;
  const rId = getActiveRoomId();

  const res = await fetch(`${FIREBASE_RTDB_URL}/${rId}.json`);
  const roomData = (await res.json()) || {};
  const seatsData = roomData.seats || {};
  const lastDeg = (roomData.bottle && roomData.bottle.deg) ? Number(roomData.bottle.deg) : currentBottleDeg;

  const occupiedSeats = [];
  Object.keys(seatsData).forEach(key => {
    const player = seatsData[key];
    if (player && player.name) {
      occupiedSeats.push({ index: Number(key), name: player.name });
    }
  });

  if (occupiedSeats.length < 2) return;

  const lastTarget = (roomData.bottle && roomData.bottle.targetSeat !== undefined) ? Number(roomData.bottle.targetSeat) : -1;
  const otherSeats = occupiedSeats.filter(s => s.index !== lastTarget);
  const targetList = otherSeats.length > 0 ? otherSeats : occupiedSeats;
  const chosen = targetList[Math.floor(Math.random() * targetList.length)];

  const targetAngle = (SEAT_ANGLES[chosen.index] !== undefined) ? SEAT_ANGLES[chosen.index] : 0;
  const currentMod = ((lastDeg % 360) + 360) % 360;
  const delta = (targetAngle - currentMod + 360) % 360;
  const nextDeg = lastDeg + 1800 + delta;
  currentBottleDeg = nextDeg;

  await fetch(`${FIREBASE_RTDB_URL}/${rId}/bottle.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deg: nextDeg,
      spinner: spinnerName || user.name,
      targetSeat: chosen.index,
      targetName: chosen.name,
      ts: Date.now()
    })
  });
  syncRoom();
}

function triggerGiftAnimation(emoji) {
  const layer = document.getElementById("giftAnimationLayer");
  if (!layer) return;
  for (let i = 0; i < 6; i++) {
    const cup = document.createElement("div");
    cup.className = "flying-cupcake";
    cup.textContent = emoji;
    cup.style.left = (15 + Math.random() * 70) + "%";
    cup.style.top = (25 + Math.random() * 45) + "%";
    cup.style.animationDelay = (i * 0.12) + "s";
    layer.appendChild(cup);
    setTimeout(() => cup.remove(), 1800);
  }
}

const giftBtn = document.getElementById("btnQuickGift");
if (giftBtn) {
  giftBtn.onclick = async () => {
    const user = getSafeCurrentUser();
    if (!user) return;
    const rId = getActiveRoomId();
    await fetch(`${FIREBASE_RTDB_URL}/${rId}/giftEvent.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: user.name,
        emoji: "🧁",
        ts: Date.now()
      })
    });
    syncRoom();
  };
}
