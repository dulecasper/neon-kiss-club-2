// === GLOBALNO STANJE ===
let currentUser = null;
let logoTapCount = 0;
let currentBottleDeg = 0;

const BOSS_PASSWORDS = ["skafikafnjak", "duki123", "BOSS2026", "neonboss"];
const BOSS_AVATAR = "badges/boss(Tvoj carski BOSS grb).jpg";

// === PROMENA EKRANA ===
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

// === 1. PROVERA DATUMA ROĐENJA (18+) ===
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

// === 2. SKRIVENI 5x KLIK ZA BOSS ULAZ ===
document.getElementById("secretBossLogo").addEventListener("click", () => {
  logoTapCount++;
  if (logoTapCount >= 5) {
    document.getElementById("secretBossBox").classList.remove("hidden");
  }
});

document.getElementById("btnBossLogin").addEventListener("click", () => {
  const pass = document.getElementById("bossPassInput").value.trim();
  if (!BOSS_PASSWORDS.includes(pass)) {
    document.getElementById("loginError").textContent = "Pogrešna BOSS lozinka!";
    return;
  }

  const bossProfile = {
    uid: "boss_duki",
    name: "BOSS",
    photo: BOSS_AVATAR,
    isBoss: true,
    rankId: 99,
    level: 99,
    coins: 999999999,
    hearts: 999999999,
    diamonds: 999999999
  };

  db.ref("players/boss_duki").update(bossProfile);
  enterLobby(bossProfile);
});

// === GOOGLE PRIJAVA ZA OSTALE ČLANOVE ===
document.getElementById("btnGoogleLogin").addEventListener("click", () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider)
    .then(res => {
      const u = res.user;
      const playerRef = db.ref("players/" + u.uid);
      playerRef.once("value", snap => {
        let data = snap.val();
        if (!data) {
          data = {
            uid: u.uid,
            name: u.displayName || "Igrač",
            photo: u.photoURL || "ai-icon.png",
            isBoss: false,
            rankId: 1,
            level: 1,
            coins: 500,
            hearts: 0,
            diamonds: 10
          };
          playerRef.set(data);
        }
        enterLobby(data);
      });
    })
    .catch(err => {
      document.getElementById("loginError").textContent = "Greška pri prijavi: " + err.message;
    });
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
    badge.textContent = "Nivo " + (user.level || 1);
  }

  document.getElementById("lobbyCoins").textContent = formatStat(user.coins, user.isBoss);
  document.getElementById("lobbyHearts").textContent = formatStat(user.hearts, user.isBoss);
  document.getElementById("lobbyDiamonds").textContent = formatStat(user.diamonds, user.isBoss);

  showScreen("screenLobby");
}

document.getElementById("btnLogout").addEventListener("click", () => {
  currentUser = null;
  auth.signOut().catch(() => {});
  showScreen("screenLogin");
});

// === 4. ULAZAK U SOBU I SINHRONIZACIJA STOLA ===
document.getElementById("btnEnterRoom").addEventListener("click", () => {
  if (!currentUser) return;

  document.getElementById("hudCoins").textContent = formatStat(currentUser.coins, currentUser.isBoss);
  document.getElementById("hudHearts").textContent = formatStat(currentUser.hearts, currentUser.isBoss);
  document.getElementById("hudDiamonds").textContent = formatStat(currentUser.diamonds, currentUser.isBoss);

  db.ref("room1/seats").once("value", snap => {
    const seats = snap.val() || {};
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
      const seatRef = db.ref("room1/seats/" + mySeat);
      seatRef.set({
        uid: currentUser.uid,
        name: currentUser.name,
        photo: currentUser.photo,
        isBoss: !!currentUser.isBoss,
        hearts: currentUser.isBoss ? "∞" : (currentUser.hearts || 0)
      });
      seatRef.onDisconnect().remove();
    }
  });

  showScreen("screenRoom");
});

document.getElementById("btnExitRoom").addEventListener("click", () => {
  if (currentUser) {
    db.ref("room1/seats").once("value", snap => {
      const seats = snap.val() || {};
      Object.keys(seats).forEach(idx => {
        if (seats[idx] && seats[idx].uid === currentUser.uid) {
          db.ref("room1/seats/" + idx).remove();
        }
      });
    });
  }
  showScreen("screenLobby");
});

// Iscrtavanje 10 mesta oko stola (bez treperenja!)
db.ref("room1/seats").on("value", snap => {
  const seats = snap.val() || {};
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
});

// === OKRETANJE FLAŠE ===
document.getElementById("btnSpin").addEventListener("click", () => {
  if (!currentUser) return;
  const extra = 720 + Math.floor(Math.random() * 360);
  currentBottleDeg += extra;
  db.ref("room1/bottle").set({
    deg: currentBottleDeg,
    spinner: currentUser.name,
    ts: Date.now()
  });
});

db.ref("room1/bottle").on("value", snap => {
  const b = snap.val();
  if (!b) return;
  document.getElementById("bottleSpinner").style.transform = `rotate(${b.deg}deg)`;
  document.getElementById("tableStatusText").textContent = `${b.spinner} je zavrteo/la flašu!`;
});

// === SLANJE POKLONA (MAFINI) ===
document.getElementById("btnQuickGift").addEventListener("click", () => {
  if (!currentUser) return;
  db.ref("room1/giftEvent").set({
    sender: currentUser.name,
    emoji: "🧁",
    ts: Date.now()
  });
});

db.ref("room1/giftEvent").on("value", snap => {
  const g = snap.val();
  if (!g || Date.now() - g.ts > 4000) return;
  const layer = document.getElementById("giftAnimationLayer");
  for (let i = 0; i < 6; i++) {
    const cup = document.createElement("div");
    cup.className = "flying-cupcake";
    cup.textContent = g.emoji || "🧁";
    cup.style.left = (15 + Math.random() * 70) + "%";
    cup.style.top = (25 + Math.random() * 45) + "%";
    cup.style.animationDelay = (i * 0.12) + "s";
    layer.appendChild(cup);
    setTimeout(() => cup.remove(), 1800);
  }
});

// === JAVNI ČAT (OGRANIČEN NA ZADNJIH 30 PORUKA) ===
document.getElementById("chatForm").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || !currentUser) return;

  db.ref("room1/chat").push({
    name: currentUser.name,
    photo: currentUser.photo,
    level: currentUser.level || 1,
    isBoss: !!currentUser.isBoss,
    text: text,
    ts: Date.now()
  });

  input.value = "";
});

db.ref("room1/chat").limitToLast(30).on("value", snap => {
  const feed = document.getElementById("chatFeed");
  feed.innerHTML = "";
  const msgs = snap.val() || {};
  Object.values(msgs).forEach(m => {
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
});
