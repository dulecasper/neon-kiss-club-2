// === PODEŠAVANJA ===
const DB_URL = "https://neon-kiss-club-2-default-rtdb.firebaseio.com";
const BOSS_PASSWORDS = ["skafikafnjak", "duki123", "BOSS2026", "neonboss"];
const BOSS_AVATAR = "badges/boss(Tvoj carski BOSS grb).jpg";

let currentUser = null;
let logoTapCount = 0;
let currentBottleDeg = 0;
let lastGiftTs = 0;

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// === 1. PROVERA GODINA (18+) ===
if (localStorage.getItem("nkc_age_verified") === "true") {
  showScreen("screenLogin");
}

document.getElementById("btnVerifyAge").addEventListener("click", () => {
  const d = parseInt(document.getElementById("ageDay").value, 10);
  const m = parseInt(document.getElementById("ageMonth").value, 10);
  const y = parseInt(document.getElementById("ageYear").value, 10);
  const err = document.getElementById("ageError");

  if (!d || !m || !y || y < 1930 || y > 2026) {
    err.textContent = "Unesite ispravan datum rođenja.";
    return;
  }

  const birth = new Date(y, m - 1, d);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) {
    age--;
  }

  if (age < 18) {
    err.textContent = "Pristup je dozvoljen samo osobama starijim od 18 godina.";
    return;
  }

  localStorage.setItem("nkc_age_verified", "true");
  showScreen("screenLogin");
});

// === 2A. TAJNI 5x KLIK ZA BOSS ULAZ ===
document.getElementById("secretBossLogo").addEventListener("click", () => {
  logoTapCount++;
  if (logoTapCount >= 5) {
    document.getElementById("secretBossBox").classList.remove("hidden");
  }
});

document.getElementById("btnBossLogin").addEventListener("click", async () => {
  const pass = document.getElementById("bossPassInput").value.trim();
  if (!BOSS_PASSWORDS.includes(pass)) {
    document.getElementById("loginError").textContent = "Pogrešna BOSS lozinka!";
    return;
  }

  const bossProfile = {
    uid: "boss_duki",
    name: "BOSS",
    gender: "M",
    photo: BOSS_AVATAR,
    isBoss: true,
    rankId: 99,
    level: 99,
    coins: 999999999,
    hearts: 999999999,
    diamonds: 999999999
  };

  await fetch(`${DB_URL}/players/boss_duki.json`, {
    method: "PATCH",
    body: JSON.stringify(bossProfile)
  });

  enterLobby(bossProfile);
});

// === 2B. GOOGLE PRIJAVA ===
window.handleGoogleLogin = async function(response) {
  try {
    const base64Url = response.credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(decodeURIComponent(escape(window.atob(base64))));

    const uid = "g_" + payload.sub;
    const res = await fetch(`${DB_URL}/players/${uid}.json`);
    let data = await res.json();

    if (!data) {
      data = {
        uid: uid,
        name: payload.name || "Član",
        gender: "M",
        photo: payload.picture || "ai-icon.png",
        isBoss: false,
        rankId: 1,
        level: 1,
        coins: 3000,
        hearts: 0,
        diamonds: 10
      };
      await fetch(`${DB_URL}/players/${uid}.json`, {
        method: "PUT",
        body: JSON.stringify(data)
      });
    }

    enterLobby(data);
  } catch (e) {
    document.getElementById("loginError").textContent = "Greška pri Google prijavi.";
  }
};

// === 2C. KLASIČNA PRIJAVA (NADIMAK + POL + LOZINKA + 3.000 NOVČIĆA) ===
document.getElementById("btnClassicLogin").addEventListener("click", async () => {
  const nick = document.getElementById("classicNick").value.trim();
  const gender = document.getElementById("classicGender").value;
  const pass = document.getElementById("classicPass").value.trim();
  const err = document.getElementById("loginError");

  if (!nick || !pass) {
    err.textContent = "Upišite nadimak i lozinku!";
    return;
  }

  const uid = "user_" + nick.toLowerCase().replace(/[^a-z0-9]/g, "_");
  const res = await fetch(`${DB_URL}/players/${uid}.json`);
  let data = await res.json();

  if (data) {
    if (data.password && data.password !== pass) {
      err.textContent = "Pogrešna lozinka za ovaj nadimak!";
      return;
    }
  } else {
    data = {
      uid: uid,
      name: nick,
      gender: gender,
      password: pass,
      photo: "ai-icon.png",
      isBoss: false,
      rankId: 1,
      level: 1,
      coins: 3000,
      hearts: 0,
      diamonds: 10
    };
    await fetch(`${DB_URL}/players/${uid}.json`, {
      method: "PUT",
      body: JSON.stringify(data)
    });
  }

  enterLobby(data);
});

// === 3. LOBI / PROFIL ===
function formatStat(val, isBoss) {
  return isBoss ? "∞" : Number(val || 0).toLocaleString("sr-RS");
}

function enterLobby(user) {
  currentUser = user;
  document.getElementById("lobbyName").textContent = user.name;
  document.getElementById("lobbyAvatar").src = user.photo || "ai-icon.png";

  const ring = document.getElementById("lobbyFrame");
  const badge = document.getElementById("lobbyRank");

  if (user.isBoss) {
    ring.classList.add("boss-ring");
    badge.classList.add("boss-badge");
    badge.textContent = "👑 CARSKI BOSS (Nivo 99)";
  } else {
    ring.classList.remove("boss-ring");
    badge.classList.remove("boss-badge");
    badge.textContent = (user.gender === "F" ? "Početnica" : "Početnik") + " • Nivo " + (user.level || 1);
  }

  document.getElementById("lobbyCoins").textContent = formatStat(user.coins, user.isBoss);
  document.getElementById("lobbyHearts").textContent = formatStat(user.hearts, user.isBoss);
  document.getElementById("lobbyDiamonds").textContent = formatStat(user.diamonds, user.isBoss);

  showScreen("screenLobby");
}

document.getElementById("btnLogout").addEventListener("click", () => {
  currentUser = null;
  showScreen("screenLogin");
});

// === 4. ULAZAK U SOBU I SINHRONIZACIJA STOLA ===
document.getElementById("btnEnterRoom").addEventListener("click", async () => {
  if (!currentUser) return;

  document.getElementById("hudCoins").textContent = formatStat(currentUser.coins, currentUser.isBoss);
  document.getElementById("hudHearts").textContent = formatStat(currentUser.hearts, currentUser.isBoss);
  document.getElementById("hudDiamonds").textContent = formatStat(currentUser.diamonds, currentUser.isBoss);

  const res = await fetch(`${DB_URL}/room1/seats.json`);
  const seats = (await res.json()) || {};
  let mySeat = currentUser.isBoss ? 0 : -1;

  if (mySeat === -1) {
    for (let i = 1; i < 10; i++) {
      if (!seats[i]) {
        mySeat = i;
        break;
      }
    }
  }

  if (mySeat !== -1) {
    await fetch(`${DB_URL}/room1/seats/${mySeat}.json`, {
      method: "PUT",
      body: JSON.stringify({
        uid: currentUser.uid,
        name: currentUser.name,
        photo: currentUser.photo,
        isBoss: !!currentUser.isBoss,
        hearts: currentUser.isBoss ? "∞" : (currentUser.hearts || 0)
      })
    });
  }

  showScreen("screenRoom");
  syncRoom();
});

document.getElementById("btnExitRoom").addEventListener("click", async () => {
  if (currentUser) {
    const res = await fetch(`${DB_URL}/room1/seats.json`);
    const seats = (await res.json()) || {};
    for (const idx of Object.keys(seats)) {
      if (seats[idx] && seats[idx].uid === currentUser.uid) {
        await fetch(`${DB_URL}/room1/seats/${idx}.json`, { method: "DELETE" });
      }
    }
  }
  showScreen("screenLobby");
});

// === SINHRONIZACIJA STOLA, FLAŠE, POKLONA I ČATA ===
async function syncRoom() {
  if (!document.getElementById("screenRoom").classList.contains("active")) return;

  try {
    const res = await fetch(`${DB_URL}/room1.json`);
    const room = (await res.json()) || {};

    const seats = room.seats || {};
    document.querySelectorAll(".seat").forEach(el => {
      const idx = el.getAttribute("data-seat");
      const p = seats[idx];
      if (!p) {
        el.className = "seat";
        el.innerHTML = "";
        return;
      }
      el.className = p.isBoss ? "seat filled boss-seat" : "seat filled";
      el.innerHTML = `
        ${p.isBoss ? '<span class="seat-crown">👑</span>' : ''}
        <img class="player-pic" src="${p.photo}" alt="${p.name}" />
        <span class="seat-label">${p.name}</span>
        <span class="seat-hearts-badge">❤️ ${p.hearts}</span>
      `;
    });

    if (room.bottle) {
      document.getElementById("bottleSpinner").style.transform = `rotate(${room.bottle.deg}deg)`;
      document.getElementById("tableStatusText").textContent = `${room.bottle.spinner} je zavrteo/la flašu!`;
    }

    if (room.giftEvent && room.giftEvent.ts > lastGiftTs && Date.now() - room.giftEvent.ts < 5000) {
      lastGiftTs = room.giftEvent.ts;
      triggerGiftAnimation(room.giftEvent.emoji || "🧁");
    }

    const feed = document.getElementById("chatFeed");
    const msgs = room.chat ? Object.values(room.chat).slice(-25) : [];
    feed.innerHTML = "";
    msgs.forEach(m => {
      const div = document.createElement("div");
      div.className = m.isBoss ? "chat-bubble boss-bubble" : "chat-bubble";
      div.innerHTML = `
        <img class="chat-ava" src="${m.photo}" alt="" />
        <div class="chat-content">
          <div class="chat-meta">
            <span class="chat-nick">${m.isBoss ? '👑 ' + m.name : m.name}</span>
            <span class="lvl-tag">${m.isBoss ? 'BOSS' : m.level + ' niv.'}</span>
          </div>
          <div class="chat-text">${m.text}</div>
        </div>
      `;
      feed.appendChild(div);
    });
    feed.scrollTop = feed.scrollHeight;
  } catch (e) {}
}

setInterval(syncRoom, 2000);

// === OKRETANJE FLAŠE ===
document.getElementById("btnSpin").addEventListener("click", async () => {
  if (!currentUser) return;
  currentBottleDeg += 720 + Math.floor(Math.random() * 360);
  await fetch(`${DB_URL}/room1/bottle.json`, {
    method: "PUT",
    body: JSON.stringify({
      deg: currentBottleDeg,
      spinner: currentUser.name,
      ts: Date.now()
    })
  });
  syncRoom();
});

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
