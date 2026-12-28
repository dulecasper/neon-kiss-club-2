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
