// === PODEŠAVANJA ===
const DB_URL = "https://neon-kiss-club-2-default-rtdb.firebaseio.com";
const BOSS_PASSWORDS = ["skafiskafnjak"];
const BOSS_AVATAR = "badges/boss(Tvoj carski BOSS grb).jpg";

let currentUser = null;
let logoTapCount = 0;
let currentBottleDeg = 0;
let lastGiftTs = 0;
// === PROVERA IP BANA IZ BOSS PANELA ===
async function checkIpBan() {
  if (localStorage.getItem("kk_boss_immune") === "1") return false;

  try {
        let ip = window.myPublicIp || "";
    if (!ip && typeof fetchVisitorIpSafe === "function") {
      ip = await fetchVisitorIpSafe();
    }
    if (!ip) return false;

    

    const safeIp = ip.replace(/\./g, "_");
    const banRes = await fetch(`${DB_URL}/bannedIps/${safeIp}.json`);
    const ban = await banRes.json();

    if (!ban) return false;

        const exp = ban.until || ban.expires || ban.bannedUntil || "permanent";
    const isPermanent = exp === "permanent" || exp === true;
    const isStillBanned = isPermanent || (Number(exp) > Date.now());

    

    if (isStillBanned) {
      // Ako je igrač bio na stolici, odmah ga skini
      if (typeof currentUser !== "undefined" && currentUser && currentUser.uid) {
        await removeUserFromSeats(currentUser.uid);
      }

          const untilText = isPermanent
      ? "TRAJNO"
      : new Date(Number(exp)).toLocaleString("sr-RS");

      
        

      document.body.innerHTML = `
        <div style="position:fixed;inset:0;background:#0d0618;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:sans-serif;z-index:999999;">
          <div style="font-size:56px;margin-bottom:12px;">🚫</div>
          <h2 style="color:#ff3b7f;margin:0 0 10px 0;">PRISTUP JE ZABRANJEN</h2>
          <p style="color:#d8c8f0;max-width:340px;line-height:1.5;margin:0 0 16px 0;">
            Vaša IP adresa (<b>${ip}</b>) je banovana od strane administratora kluba.
          </p>
          <div style="background:rgba(255,59,127,0.15);border:1px solid #ff3b7f;padding:10px 18px;border-radius:10px;color:#ffd1e1;font-size:14px;">
            Trajanje zabrane: <b>${untilText}</b>
          </div>
        </div>
      `;
      return true;
    } else {
      // Ban je istekao -> obriši ga iz baze
      await fetch(`${DB_URL}/bannedIps/${safeIp}.json`, { method: "PUT", body: "null" });
      return false;
    }
  } catch (e) {
    return false;
  }
}


  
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
document.getElementById("btnEnterRoom").addEventListener("click", async () => {
  if (!currentUser) return;

  await removeUserFromSeats(currentUser.uid);

  document.getElementById("hudCoins").textContent = formatStat(currentUser.coins, currentUser.isBoss);
  document.getElementById("hudHearts").textContent = formatStat(currentUser.hearts, currentUser.isBoss);
  document.getElementById("hudDiamonds").textContent = formatStat(currentUser.diamonds, currentUser.isBoss);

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
    await fetch(`${DB_URL}/room1/seats/${mySeat}.json`, {
      method: "PUT",
      body: JSON.stringify({
        uid: currentUser.uid,
        name: currentUser.name,
        photo: currentUser.photo,
        isBoss: !!currentUser.isBoss,
        hearts: currentUser.isBoss ? "∞" : (currentUser.hearts || 0),
        lastSeen: Date.now()
      })
    });
  }

  showScreen("screenRoom");
  syncRoom();
});

document.getElementById("btnExitRoom").addEventListener("click", async () => {
  if (currentUser) {
    await removeUserFromSeats(currentUser.uid);
  }
  window.mySeatIndex = undefined;
  showScreen("screenLobby");
});

// === SINHRONIZACIJA STOLA, FLAŠE, POKLONA I ČATA ===
async function syncRoom() {
  if (!document.getElementById("screenRoom").classList.contains("active")) return;

  try {
    // 1. Pošalji puls da si aktivan na svojoj stolici
    if (currentUser && window.mySeatIndex !== undefined) {
      fetch(`${DB_URL}/room1/seats/${window.mySeatIndex}/lastSeen.json`, {
        method: "PUT",
        body: JSON.stringify(Date.now())
      });
    }

    const res = await fetch(`${DB_URL}/room1.json`);
    const room = (await res.json()) || {};

    const seats = room.seats || {};

    // 2. Automatski ukloni igrače koji su izašli/zatvorili aplikaciju pre više od 12 sekundi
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
      const ramSlika = p.isBoss ? "ram-boss.jpg" : (p.frame || "");
      el.innerHTML = `
        ${ramSlika ? `<img class="vip-frame-img" src="${ramSlika}" alt="" />` : ''}
        <img class="player-pic" src="${p.photo}" alt="${p.name}" />
        <span class="seat-label">${p.name}</span>
        <span class="seat-hearts-badge">💋 ${p.hearts}</span>
      `;
    });

    

                    // Automatsko vrtenje čim su za stolom 2+ igrača (svakih 7 sekundi, bez sudaranja uređaja)
    const activePlayers = Object.values(seats).filter(function(p) { return p && p.name; });
    const statusEl = document.getElementById("tableStatusText");

    if (activePlayers.length < 2) {
      if (statusEl) statusEl.textContent = "Čekaju se igrači (2+)...";
    } else {
      const lastTs = (room.bottle && room.bottle.ts) ? Number(room.bottle.ts) : 0;
      const elapsed = Date.now() - lastTs;

            if (elapsed >= 7000 && currentUser && !window.isSpinningNow) {
        window.isSpinningNow = true;
        setTimeout(function() {
          spinBottleAction(currentUser.name).finally(function() {
            setTimeout(function() { window.isSpinningNow = false; }, 3000);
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

      document.querySelectorAll("#screenRoom .seat").forEach(function(s) {
        s.classList.remove("bottle-target");
      });

      const targetSeat = room.bottle.targetSeat;
      const targetName = room.bottle.targetName;
      setTimeout(function() {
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
    const msgs = room.chat ? Object.values(room.chat).slice(-25) : [];
    feed.innerHTML = "";
    msgs.forEach(function(m) {
      const div = document.createElement("div");
      div.className = m.isBoss ? "chat-bubble boss-bubble" : "chat-bubble";
      div.innerHTML =
        '<img class="chat-ava" src="' + m.photo + '" alt="" />' +
        '<div class="chat-content">' +
          '<div class="chat-meta">' +
            '<span class="chat-nick">' + (m.isBoss ? '👑 ' + m.name : m.name) + '</span>' +
            '<span class="lvl-tag">' + (m.isBoss ? 'BOSS' : m.level + ' niv.') + '</span>' +
          '</div>' +
          '<div class="chat-text">' + m.text + '</div>' +
        '</div>';
      feed.appendChild(div);
    });
    feed.scrollTop = feed.scrollHeight;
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
  Object.keys(seatsData).forEach(function(key) {
    const player = seatsData[key];
    if (player && player.name) {
      occupiedSeats.push({
        index: Number(key),
        name: player.name
      });
    }
  });

  if (occupiedSeats.length < 2) return;

  // Bira sledećeg igrača naizmenično (da ne staje stalno na istog kada ih je dvoje)
  const lastTarget = (roomData.bottle && roomData.bottle.targetSeat !== undefined) ? Number(roomData.bottle.targetSeat) : -1;
  const otherSeats = occupiedSeats.filter(function(s) { return s.index !== lastTarget; });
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

document.getElementById("btnQuickGift").addEventListener("click", async () => {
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
});

// === SLANJE PORUKE U ČAT ===
document.getElementById("chatForm").addEventListener("submit", async e => {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || !currentUser) return;

  input.value = "";
  await fetch(`${DB_URL}/room1/chat.json`, {
    method: "POST",
    body: JSON.stringify({
      name: currentUser.name,
      photo: currentUser.photo,
      level: currentUser.level || 1,
      isBoss: !!currentUser.isBoss,
      text: text,
      ts: Date.now()
    })
  });
  syncRoom();
});
window.onerror = function(msg, url, line) {
  alert("Greška u redu " + line + ": " + msg);
};
