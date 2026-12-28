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

