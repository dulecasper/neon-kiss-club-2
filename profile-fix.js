function saveImageToDB(key, dataUrl) {
  return new Promise(function(resolve) {
    try {
      const req = indexedDB.open("nkc_media_db", 1);
      req.onupgradeneeded = function(e) { e.target.result.createObjectStore("images"); };
      req.onsuccess = function(e) {
        const tx = e.target.result.transaction("images", "readwrite");
        tx.objectStore("images").put(dataUrl, key);
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      };
      req.onerror = function() { resolve(false); };
    } catch (err) { resolve(false); }
  });
}

function loadImageFromDB(key) {
  return new Promise(function(resolve) {
    try {
      const req = indexedDB.open("nkc_media_db", 1);
      req.onupgradeneeded = function(e) { e.target.result.createObjectStore("images"); };
      req.onsuccess = function(e) {
        const tx = e.target.result.transaction("images", "readonly");
        const getReq = tx.objectStore("images").get(key);
        getReq.onsuccess = function() { resolve(getReq.result || ""); };
        getReq.onerror = function() { resolve(""); };
      };
      req.onerror = function() { resolve(""); };
    } catch (err) { resolve(""); }
  });
}

window.changeProfileImage = function(input, type) {
  if (!input.files || !input.files[0] || !currentUser || !currentUser.uid) return;
  const file = input.files[0];
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = async function() {
      const canvas = document.createElement("canvas");
      const maxW = type === "cover" ? 640 : 280;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL("image/jpeg", 0.70);

      const field = type === "cover" ? "coverPhoto" : "photo";
      currentUser[field] = compressed;
      await saveImageToDB(field + "_" + currentUser.uid, compressed);

      if (type === "cover") {
        const cImg = document.getElementById("profileCoverImg");
        if (cImg) { cImg.src = compressed; cImg.style.display = "block"; }
      } else {
        const aImg = document.getElementById("lobbyAvatar");
        if (aImg) aImg.src = compressed;
      }

      try {
        await fetch(DB_URL + "/players/" + currentUser.uid + ".json", {
          method: "PATCH",
          body: JSON.stringify({ [field]: compressed })
        });
      } catch (err) {}
      input.value = "";
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
};

// Automatski vrati naslovnu i profilnu sliku čim se stranica učita ili osveži
setInterval(async function() {
  if (!currentUser || !currentUser.uid) return;
  const cImg = document.getElementById("profileCoverImg");
  if (cImg && (!cImg.src || cImg.style.display === "none" || cImg.src.endsWith("/"))) {
    const savedCover = await loadImageFromDB("coverPhoto_" + currentUser.uid);
    if (savedCover) {
      cImg.src = savedCover;
      cImg.style.display = "block";
    }
  }
  const savedAvatar = await loadImageFromDB("photo_" + currentUser.uid);
  const aImg = document.getElementById("lobbyAvatar");
  if (aImg && savedAvatar && aImg.src !== savedAvatar) {
    aImg.src = savedAvatar;
  }
}, 800);
// Povećaj visinu cover banera da se cela kruna i slova BOSS lepo vide
const coverBoxEl = document.getElementById("profileCoverBox");
const coverImgEl = document.getElementById("profileCoverImg");
if (coverBoxEl) {
  coverBoxEl.style.height = window.innerWidth > 600 ? "270px" : "180px";
}
if (coverImgEl) {
  coverImgEl.style.objectFit = "fill";
}
// Automatsko osvežavanje novčića, ranga, poljubaca i dijamanata iz baze u realnom vremenu
const NKC_RANK_NAMES = {
  1: "Početnik",
  2: "Zavodnik",
  3: "Šarmer",
  4: "Ljubavnik",
  5: "Kazanova",
  6: "Strastveni Igrač",
  7: "VIP Zavodnik",
  8: "Princ Kluba",
  9: "Kralj Poljubaca",
  10: "Legenda Kluba"
};

setInterval(async function() {
  if (!currentUser || !currentUser.uid || currentUser.isBoss) return;
  try {
    const res = await fetch(DB_URL + "/players/" + currentUser.uid + ".json");
    const fresh = await res.json();
    if (!fresh) return;

    currentUser.coins = Number(fresh.coins) || 0;
    trackedCoins = currentUser.coins;

    currentUser.hearts = Number(fresh.hearts) || 0;
    currentUser.diamonds = Number(fresh.diamonds) || 0;
    currentUser.rankId = Number(fresh.rankId) || 1;

    // Ažuriraj prikaz na profilu (u lobiju)
    const lCoins = document.getElementById("lobbyCoins");
    const lHearts = document.getElementById("lobbyHearts");
    const lDiamonds = document.getElementById("lobbyDiamonds");
    const lRank = document.getElementById("lobbyRank");
    if (lCoins) lCoins.textContent = currentUser.coins;
    if (lHearts) lHearts.textContent = currentUser.hearts;
    if (lDiamonds) lDiamonds.textContent = currentUser.diamonds;
    if (lRank) {
      lRank.textContent = NKC_RANK_NAMES[currentUser.rankId] || ("Rang " + currentUser.rankId);
    }

    // Ažuriraj prikaz novčića i u sobi za stolom (ako je igrač u sobi)
    const rCoins = document.getElementById("roomMyCoins");
    if (rCoins) rCoins.textContent = currentUser.coins;

    // Sačuvaj osveženo stanje u uređaju
    const slimUser = Object.assign({}, currentUser, { coverPhoto: "", gallery: {} });
    localStorage.setItem("nkc_saved_user", JSON.stringify(slimUser));
  } catch (err) {}
}, 3000);

// === BOSS OPCIJA: BRISANJE NALOGA IZ BAZE (UREDNA KARTICA) ===
function injectBossDeleteBox() {
  const modal = document.getElementById("modalBossPanel");
  if (!modal || document.getElementById("bossDeleteBox")) return;
  const grid = modal.querySelector(".boss-grid") || modal.querySelector(".boss-panel-content") || modal.firstElementChild || modal;

  const box = document.createElement("div");
  box.id = "bossDeleteBox";
  box.className = "boss-card";
  box.innerHTML =
    '<h3>🗑️ Brisanje naloga (duplikati / stari nalozi)</h3>' +
    '<select id="bossDeletePlayer" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;background:#140a26;color:#fff;border:1px solid rgba(255,255,255,0.25);margin-bottom:10px;font-size:14px;">' +
      '<option value="">Izaberi nalog za brisanje...</option>' +
    '</select>' +
    '<button type="button" id="btnBossDeleteAccount" style="width:100%;padding:11px;border-radius:10px;border:none;background:#e91e63;color:#fff;font-weight:800;font-size:14px;cursor:pointer;">🗑️ Trajno obriši izabrani nalog</button>' +
    '<div id="bossDeleteMsg" style="font-size:12px;color:#ffd700;margin-top:8px;"></div>';

  grid.appendChild(box);

  document.getElementById("btnBossDeleteAccount").onclick = async function() {
    const sel = document.getElementById("bossDeletePlayer");
    const msg = document.getElementById("bossDeleteMsg");
    const uid = sel.value;
    if (!uid) { msg.textContent = "Izaberi nalog iz liste!"; return; }
    if (uid === "boss_duki") { msg.textContent = "Ne možeš obrisati glavni BOSS nalog!"; return; }

    msg.textContent = "Brisanje u toku...";
    try {
      await fetch(DB_URL + "/players/" + uid + ".json", { method: "DELETE" });
      msg.textContent = "✅ Nalog je trajno obrisan iz baze!";
      const opt = sel.querySelector('option[value="' + uid + '"]');
      if (opt) opt.remove();
      sel.value = "";
    } catch (e) {
      msg.textContent = "Greška pri brisanju.";
    }
  };
}

document.addEventListener("click", async function(e) {
  if (e.target && (e.target.id === "btnOpenBossPanel" || e.target.closest("#btnOpenBossPanel"))) {
    injectBossDeleteBox();
    const sel = document.getElementById("bossDeletePlayer");
    if (!sel) return;
    sel.innerHTML = '<option value="">Učitavanje naloga...</option>';
    try {
      const res = await fetch(DB_URL + "/players.json");
      const players = (await res.json()) || {};
      sel.innerHTML = '<option value="">Izaberi nalog za brisanje...</option>';
      Object.entries(players).forEach(function([key, p]) {
        const realUid = (p && p.uid) ? p.uid : key;
        if (!p || realUid === "boss_duki") return;
        const userTag = p.username ? (" (" + p.username + ")") : " (stari duplikat)";
        const coinsTag = " • 💰 " + (isNaN(Number(p.coins)) ? "NaN" : (p.coins || 0));
        sel.innerHTML += '<option value="' + realUid + '">' + (p.name || "Bez imena") + userTag + coinsTag + '</option>';
      });
    } catch (err) {
      sel.innerHTML = '<option value="">Greška pri učitavanju</option>';
    }
  }
});

// Automatski popuni SVE padajuće menije u BOSS panelu svim registrovanim igračima (uključujući N)
document.addEventListener("click", async function(e) {
  if (e.target && (e.target.id === "btnOpenBossPanel" || e.target.closest("#btnOpenBossPanel"))) {
    try {
      const res = await fetch(DB_URL + "/players.json");
      const players = (await res.json()) || {};
      const allMenuIds = ["bossCoinsPlayer", "bossRankPlayer", "bossWarnPlayer", "bossBanPlayer"];
      allMenuIds.forEach(function(menuId) {
        const sel = document.getElementById(menuId);
        if (!sel) return;
        sel.innerHTML = '<option value="">Izaberi igrača...</option>';
        Object.entries(players).forEach(function([key, p]) {
          const realUid = (p && p.uid) ? p.uid : key;
          if (!p || realUid === "boss_duki" || p.isBoss) return;
          const label = (p.name || "Bez imena") + (p.username ? " (" + p.username + ")" : "");
          sel.innerHTML += '<option value="' + realUid + '">' + label + '</option>';
        });
      });
    } catch (err) {}
  }
});

// === UNIVERZALNO TRAJNO ČUVANJE NOVČIĆA (SOBA, RULET, KUPOVINA, POKLONI) ===
let trackedCoins = null;
let lockSyncUntil = 0;

setInterval(async function() {
  if (!currentUser || !currentUser.uid || currentUser.isBoss) return;
if (Date.now() < lockSyncUntil) return;

  // Čitamo trenutno stanje novčića sa ekrana ili iz memorije igre
  const rCoinsEl = document.getElementById("roomMyCoins");
  const lCoinsEl = document.getElementById("lobbyCoins");
  const roomScreen = document.getElementById("screenRoom");
  const isInRoom = roomScreen && roomScreen.classList.contains("active");

  let activeVal = Number(currentUser.coins);
  if (isInRoom && rCoinsEl && !isNaN(Number(rCoinsEl.textContent))) {
    activeVal = Number(rCoinsEl.textContent);
  } else if (!isInRoom && lCoinsEl && !isNaN(Number(lCoinsEl.textContent))) {
    activeVal = Number(lCoinsEl.textContent);
  }

  if (isNaN(activeVal)) return;

  if (trackedCoins === null) {
    trackedCoins = activeVal;
    return;
  }

  // Ako se iznos novčića promenio na ekranu (potrošnja u sobi, ruletu, prodavnici ili dobitak na ruletu)
  if (activeVal !== trackedCoins) {
    trackedCoins = activeVal;
    currentUser.coins = activeVal;
    lockSyncUntil = Date.now() + 4500; // Zaključaj da stara vrednost iz baze ne vrati pare

    if (rCoinsEl) rCoinsEl.textContent = activeVal;
    if (lCoinsEl) lCoinsEl.textContent = activeVal;

    try {
      const slimUser = Object.assign({}, currentUser, { coverPhoto: "", gallery: {} });
      localStorage.setItem("nkc_saved_user", JSON.stringify(slimUser));
    } catch (e) {}

    try {
      await fetch(DB_URL + "/players/" + currentUser.uid + ".json", {
        method: "PATCH",
        body: JSON.stringify({ coins: activeVal })
      });
    } catch (err) {}
  }
}, 400);

// === BOSS KARTICA: PREGLED KORISNIČKIH IMENA I ŠIFARA ČLANOVA ===
function injectBossPasswordsBox() {
  const modal = document.getElementById("modalBossPanel");
  if (!modal || document.getElementById("bossPasswordsBox")) return;
  const grid = modal.querySelector(".boss-grid") || modal.querySelector(".boss-panel-content") || modal.firstElementChild || modal;

  const box = document.createElement("div");
  box.id = "bossPasswordsBox";
  box.className = "boss-card";
  box.innerHTML =
    '<h3>🔐 Korisnička imena i šifre članova</h3>' +
    '<div id="bossPasswordsList" style="max-height:190px;overflow-y:auto;background:#140a26;border:1px solid rgba(255,255,255,0.2);border-radius:10px;padding:10px;font-size:13px;color:#fff;text-align:left;line-height:1.7;">Učitavanje...</div>';

  grid.appendChild(box);
}

document.addEventListener("click", async function(e) {
  if (e.target && (e.target.id === "btnOpenBossPanel" || e.target.closest("#btnOpenBossPanel"))) {
    injectBossPasswordsBox();
    const listEl = document.getElementById("bossPasswordsList");
    if (!listEl) return;
    listEl.innerHTML = "Učitavanje šifara...";

    try {
      const [resAcc, resPl] = await Promise.all([
        fetch(DB_URL + "/accounts.json"),
        fetch(DB_URL + "/players.json")
      ]);
      const accounts = (await resAcc.json()) || {};
      const players = (await resPl.json()) || {};

      let html = "";
      const seenUids = new Set();

      // 1. Prvo prikaži sve iz grane /accounts
      Object.values(accounts).forEach(function(acc) {
        if (!acc || acc.uid === "boss_duki") return;
        seenUids.add(acc.uid);
        html +=
          '<div style="border-bottom:1px solid rgba(255,255,255,0.1);padding:4px 0;">' +
            '👤 <strong style="color:#ffd700;">' + (acc.name || "Bez imena") + '</strong>' +
            ' • Korisnik: <span style="color:#00e676;font-weight:800;">' + (acc.username || "-") + '</span>' +
            ' • Šifra: <span style="color:#ff80ab;font-weight:800;">' + (acc.password || "(nije sačuvana)") + '</span>' +
          '</div>';
      });

      // 2. Dodaj i igrače iz /players ako nisu u /accounts
      Object.values(players).forEach(function(p) {
        if (!p || !p.uid || p.uid === "boss_duki" || p.isBoss || seenUids.has(p.uid)) return;
        html +=
          '<div style="border-bottom:1px solid rgba(255,255,255,0.1);padding:4px 0;">' +
            '👤 <strong style="color:#ffd700;">' + (p.name || "Bez imena") + '</strong>' +
            ' • Korisnik: <span style="color:#00e676;font-weight:800;">' + (p.username || "-") + '</span>' +
            ' • Šifra: <span style="color:#ff80ab;font-weight:800;">' + (p.password || "(stari nalog)") + '</span>' +
          '</div>';
      });

      listEl.innerHTML = html || "Trenutno nema registrovanih članova.";
    } catch (err) {
      listEl.innerHTML = "Greška pri učitavanju šifara.";
    }
  }
});


