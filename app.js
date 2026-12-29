window.onerror = function(msg, url, line) { alert("GREŠKA u app.js (red " + line + "): " + msg); };
alert("Novi app.js je učitan!");

let currentBottleDeg = 0;
let lastGiftTs = 0;

// Pomoćna funkcija koja briše trenutnog igrača sa svih stolica u sobi
async function removeUserFromSeats(uid) {
  if (!uid) return;
  try {
    const res = await fetch(`${DB_URL}/room1/seats.json`);
    const seats = (await res.json()) || {};
    for (const idx of Object.keys(seats)) {
      if (seats[idx] && seats[idx].uid === uid) {
        await fetch(`${DB_URL}/room1/seats/${idx}.json`, { method: "DELETE" });
      }
    }
  } catch (e) {}
}

// === 4. ULAZAK U SOBU I SINHRONIZACIJA STOLA ===
async function enterRoomHandler() {
  if (!currentUser) return;

  await removeUserFromSeats(currentUser.uid);

  const hc = document.getElementById("hudCoins");
  const hh = document.getElementById("hudHearts");
  const hd = document.getElementById("hudDiamonds");
  if (hc) hc.textContent = currentUser.isBoss ? "∞" : Number(currentUser.coins || 0).toLocaleString("sr-RS");
  if (hh) hh.textContent = currentUser.isBoss ? "∞" : Number(currentUser.hearts || 0).toLocaleString("sr-RS");
  if (hd) hd.textContent = currentUser.isBoss ? "∞" : Number(currentUser.diamonds || 0).toLocaleString("sr-RS");

  const res = await fetch(`${DB_URL}/room1/seats.json`);
  const seats = (await res.json()) || {};

  for (const idx of Object.keys(seats)) {
    if (seats[idx] && (!seats[idx].lastSeen || Date.now() - Number(seats[idx].lastSeen) > 12000)) {
      delete seats[idx];
      await fetch(`${DB_URL}/room1/seats/${idx}.json`, { method: "DELETE" });
    }
  }

  let mySeat = currentUser.isBoss ? 0 : -1;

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
    const izabraniRam = currentUser.frame || localStorage.getItem('nkc_frame_' + currentUser.uid) || (currentUser.isBoss ? 'frames/boss.webp' : '');
    await fetch(`${DB_URL}/room1/seats/${mySeat}.json`, {
      method: "PUT",
      body: JSON.stringify({
        uid: currentUser.uid,
        name: currentUser.name,
        photo: currentUser.photo,
        isBoss: !!currentUser.isBoss,
        frame: izabraniRam,
        hearts: currentUser.isBoss ? "∞" : (currentUser.hearts || 0),
        lastSeen: Date.now()
      })
    });

  }

  showScreen("screenRoom");
  syncRoom();
}

// Poveži dugme za ulazak u sobu bez obzira koji mu je ID u HTML-u
document.querySelectorAll("button").forEach(btn => {
  if (btn.id === "btnEnterRoom" || btn.textContent.includes("Uđi u sobu")) {
    btn.onclick = enterRoomHandler;
  }
});

const exitBtn = document.getElementById("btnExitRoom");
if (exitBtn) {
  exitBtn.onclick = async () => {
    if (currentUser) {
      await removeUserFromSeats(currentUser.uid);
    }
    window.mySeatIndex = undefined;
    showScreen("screenLobby");
  };
}

// === SINHRONIZACIJA STOLA, FLAŠE, POKLONA I ČATA ===
async function syncRoom() {
  const roomScreen = document.getElementById("screenRoom");
  if (!roomScreen || !roomScreen.classList.contains("active")) return;

  try {
    if (currentUser && window.mySeatIndex !== undefined) {
      fetch(`${DB_URL}/room1/seats/${window.mySeatIndex}/lastSeen.json`, {
        method: "PUT",
        body: JSON.stringify(Date.now())
      });
    }

    const res = await fetch(`${DB_URL}/room1.json`);
    const room = (await res.json()) || {};
    const seats = room.seats || {};

    for (const idx of Object.keys(seats)) {
      const p = seats[idx];
      if (p && (!p.lastSeen || Date.now() - Number(p.lastSeen) > 12000)) {
        delete seats[idx];
        fetch(`${DB_URL}/room1/seats/${idx}.json`, { method: "DELETE" });
      }
    }

    document.querySelectorAll(".seat").forEach(el => {
      const idx = el.getAttribute("data-seat");
      const p = seats[idx];
      if (!p) {
        el.className = "seat";
        el.innerHTML = "";
        return;
      }
      el.className = p.isBoss ? "seat filled boss-seat" : "seat filled";
            const ramSlika = p.frame || (p.isBoss ? "frames/boss.webp" : "");

      el.innerHTML = `
        ${ramSlika ? `<img class="vip-frame-img" src="${ramSlika}" alt="" />` : ''}
        <img class="player-pic" src="${p.photo}" alt="${p.name}" />
        <span class="seat-label">${p.name}</span>
        <span class="seat-hearts-badge">💋 ${p.hearts}</span>
      `;
    });

    // Automatsko vrtenje čim su za stolom 2+ igrača
    const activePlayers = Object.values(seats).filter(p => p && p.name);
    const statusEl = document.getElementById("tableStatusText");

    if (activePlayers.length < 2) {
      if (statusEl) statusEl.textContent = "Čekaju se igrači (2+)...";
    } else {
      const lastTs = (room.bottle && room.bottle.ts) ? Number(room.bottle.ts) : 0;
      const elapsed = Date.now() - lastTs;

      if ((elapsed < 0 || elapsed >= 7000) && currentUser && !window.isSpinningNow) {
        window.isSpinningNow = true;
        setTimeout(() => {
          spinBottleAction(currentUser.name).finally(() => {
            setTimeout(() => { window.isSpinningNow = false; }, 3000);
          });
        }, Math.floor(Math.random() * 500));
      }
    }

    // Pokreni animaciju flaše kada stigne novi spin iz baze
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
    const feed = document.getElementById("chatFeed");
    if (feed) {
      // Stilizuj sam prozor četa na tačno 2.5 vidljive poruke (138px)
      feed.style.maxHeight = "138px";
      feed.style.height = "138px";
      feed.style.overflowY = "auto";
      feed.style.display = "flex";
      feed.style.flexDirection = "column";
      feed.style.gap = "6px";
      feed.style.padding = "6px 8px";

      const msgs = room.chat ? Object.values(room.chat).slice(-25) : [];
      const lastKey = msgs.length ? JSON.stringify(msgs[msgs.length - 1]) : "";
      if (feed.getAttribute("data-last-msg") !== lastKey) {
        feed.setAttribute("data-last-msg", lastKey);
        feed.innerHTML = "";
        msgs.forEach(m => {
          const rId = Number(m.rankId) || Number(m.level) || 1;
          const isBossMsg = Boolean(m.isBoss || m.uid === "boss_duki");
          const isModMsg = Boolean(m.isMod || m.role === "mod");
          const isMysticMsg = (!isBossMsg && !isModMsg && (rId >= 16 || m.frame === "frames/mystic.webp"));
          const isLegendMsg = (!isBossMsg && !isModMsg && !isMysticMsg && rId === 15);
          const isVipMsg = (!isBossMsg && !isModMsg && !isMysticMsg && !isLegendMsg && rId >= 5);

          // Određivanje podloge po rangu (BOSS > MOD > MYSTIC > LEGEND > VIP > Nivo)
          let bgStyle = "background: rgba(24, 15, 48, 0.85); border: 1px solid rgba(168, 85, 247, 0.35);";
          let badgeText = rId + " niv.";
          let badgeBg = "rgba(255,255,255,0.16)";

          if (isBossMsg) {
            bgStyle = "background: linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%); border: 1.5px solid #fde047; box-shadow: 0 0 10px rgba(253, 224, 71, 0.35);";
            badgeText = "👑 BOSS";
            badgeBg = "rgba(0, 0, 0, 0.35)";
          } else if (isModMsg) {
            bgStyle = "background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 55%, #2563eb 100%); border: 1.5px solid #60a5fa; box-shadow: 0 0 8px rgba(96, 165, 250, 0.35);";
            badgeText = "🛡️ MOD";
            badgeBg = "rgba(0, 0, 0, 0.3)";
          } else if (isMysticMsg) {
            bgStyle = "background: linear-gradient(135deg, #3b0764 0%, #6d28d9 48%, #0284c7 100%); border: 1.5px solid #7dd3fc; box-shadow: 0 0 12px rgba(125, 211, 252, 0.45);";
            badgeText = "💎 MYSTIC";
            badgeBg = "rgba(15, 23, 42, 0.45)";
          } else if (isLegendMsg) {
            bgStyle = "background: linear-gradient(135deg, #7c2d12 0%, #c2410c 55%, #9333ea 100%); border: 1px solid #fdba74;";
            badgeText = "🔥 LEGEND";
            badgeBg = "rgba(0, 0, 0, 0.3)";
          } else if (isVipMsg) {
            bgStyle = "background: linear-gradient(135deg, #4c1d95 0%, #7e22ce 60%, #be185d 100%); border: 1px solid #e879f9;";
            badgeText = "⭐ VIP " + (rId - 4);
            badgeBg = "rgba(0, 0, 0, 0.28)";
          }

          const frameHtml = m.frame
            ? '<img src="' + m.frame + '" alt="" style="position:absolute;top:50%;left:50%;width:124%;height:124%;transform:translate(-50%,-50%);pointer-events:none;z-index:3;object-fit:contain;" />'
            : '';

          const div = document.createElement("div");
          div.style.cssText = bgStyle + "display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:14px;min-height:48px;color:#ffffff;position:relative;overflow:visible;";
          div.innerHTML =
            '<div style="position:relative;width:40px;height:40px;min-width:40px;display:flex;align-items:center;justify-content:center;overflow:visible;">' +
              '<img src="' + (m.photo || "") + '" alt="" style="width:36px;height:36px;border-radius:10px;object-fit:cover;z-index:1;" />' +
              frameHtml +
            '</div>' +
            '<div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;">' +
              '<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">' +
                '<span style="font-weight:800;font-size:12px;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (m.name || "Igrač") + '</span>' +
                '<span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px;background:' + badgeBg + ';color:#ffffff;white-space:nowrap;">' + badgeText + '</span>' +
              '</div>' +
              '<div style="font-size:13px;font-weight:600;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.65);line-height:1.25;word-break:break-word;">' + (m.text || "") + '</div>' +
            '</div>';
          feed.appendChild(div);
        });
        feed.scrollTop = feed.scrollHeight;
      }
    }

    
  } catch (e) {}
}

setInterval(syncRoom, 2000);

// TAČNI UGLOVI ZA SVIH 12 STOLICA U MREŽI 4x4
const SEAT_ANGLES = {
  0: 315, 1: 342, 2: 18,  3: 45,
  4: 288,                 5: 72,
  6: 252,                 7: 108,
  8: 225, 9: 198, 10: 162, 11: 135
};

async function spinBottleAction(spinnerName) {
  if (!currentUser) return;

  const res = await fetch(DB_URL + "/room1.json");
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

  await fetch(DB_URL + "/room1/bottle.json", {
    method: "PUT",
    body: JSON.stringify({
      deg: nextDeg,
      spinner: spinnerName || currentUser.name,
      targetSeat: chosen.index,
      targetName: chosen.name,
      ts: Date.now()
    })
  });
  syncRoom();
}

// === SLANJE POKLONA ===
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
    if (!currentUser) return;
    await fetch(`${DB_URL}/room1/giftEvent.json`, {
      method: "PUT",
      body: JSON.stringify({
        sender: currentUser.name,
        emoji: "🧁",
        ts: Date.now()
      })
    });
    syncRoom();
  };
}

// === SLANJE PORUKE U ČAT ===
const chatForm = document.getElementById("chatForm");
if (chatForm) {
  chatForm.onsubmit = async e => {
    e.preventDefault();
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text || !currentUser) return;

    const activeFrameId = localStorage.getItem("nkc_my_active_frame") || currentUser.activeFrame || "";
    let frameImg = currentUser.frame || "";
    if (!frameImg && typeof SHOP_CATALOG !== "undefined") {
      const fObj = SHOP_CATALOG.find(i => i.id === activeFrameId);
      if (fObj && fObj.img) frameImg = fObj.img;
    }

    input.value = "";
    await fetch(`${DB_URL}/room1/chat.json`, {
      method: "POST",
      body: JSON.stringify({
        uid: currentUser.uid || "",
        name: currentUser.name,
        photo: currentUser.photo,
        level: currentUser.level || 1,
        rankId: currentUser.rankId || currentUser.level || 1,
        role: currentUser.role || "",
        isMod: Boolean(currentUser.isMod || currentUser.role === "mod"),
        isBoss: Boolean(currentUser.isBoss || currentUser.uid === "boss_duki"),
        frame: frameImg,
        text: text,
        ts: Date.now()
      })
    });
    syncRoom();
  };
}

