// coin-flip script.js — vanilla JS
const flipBtn = document.getElementById("flipBtn");
const coin = document.getElementById("coin");
const resultText = document.getElementById("resultText");
const cheatBadge = document.getElementById("cheatBadge");

let cheat = false; // old flag (kept for compatibility)
let rotationAcc = 0;
const DURATION = 1000;

// -------------------------------------------------------
// NEW CHEAT SYSTEM (clean + reliable)
// -------------------------------------------------------
let tapCount = 0;
let lastTapTime = 0;
const TAP_GAP = 420; // ms

let headsCheat = false;
let tailsCheat = false;

// Reset all cheat flags (called after flip)
function resetCheats() {
  tapCount = 0;
  headsCheat = false;
  tailsCheat = false;
  cheat = false;
}

// Core tap handler → works for desktop & mobile
function handleTap() {
  const now = Date.now();

  // new tap sequence OR continuing?
  if (now - lastTapTime <= TAP_GAP) {
    tapCount++;
  } else {
    tapCount = 1;
  }
  lastTapTime = now;

  // PRIORITY RULE:
  if (tapCount === 3) {
    tailsCheat = true;
    headsCheat = false;
    flashCheatBadge("");
  } else if (tapCount === 2 && !tailsCheat) {
    headsCheat = true;
    flashCheatBadge("");
  }
}

// -------------------------------------------------------
// DESKTOP DOUBLE CLICK → counts as exactly 2 taps (heads)
// -------------------------------------------------------
document.addEventListener("dblclick", () => {
  handleTap(); // 1st
  handleTap(); // 2nd → Heads cheat
});

// -------------------------------------------------------
// MOBILE TAP DETECTION
// -------------------------------------------------------
let touchMoved = false;
document.addEventListener(
  "touchstart",
  () => {
    touchMoved = false;
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  () => {
    touchMoved = true;
  },
  { passive: true }
);

document.addEventListener(
  "touchend",
  () => {
    if (!touchMoved) {
      handleTap();
    }
  },
  { passive: true }
);

// -------------------------------------------------------
// DESKTOP SINGLE CLICK (also counts as tap)
// -------------------------------------------------------
document.addEventListener("click", (e) => {
  // ignore clicks on the Flip button (Flip is not a cheat tap)
  if (e.target === flipBtn) return;
  handleTap();
});

// -------------------------------------------------------
// KEYBOARD
// -------------------------------------------------------
flipBtn.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    flipBtn.click();
  }
});

// -------------------------------------------------------
// FLIP BUTTON
// -------------------------------------------------------
flipBtn.addEventListener("click", () => {
  if (flipBtn.disabled) return;

  flipBtn.disabled = true;
  resultText.textContent = "";
  flipBtn.setAttribute("aria-pressed", "true");

  // -----------------------------------
  // DETERMINE RESULT WITH PRIORITY
  // -----------------------------------
  let result;

  if (tailsCheat) result = "tails";
  else if (headsCheat || cheat) result = "heads";
  else result = Math.random() < 0.5 ? "heads" : "tails";

  // animate rotation
  const finalFaceDeg = result === "heads" ? 0 : 180;
  rotationAcc += 360 * 3 + finalFaceDeg;

  coin.style.transition = `transform ${DURATION}ms cubic-bezier(.2,.8,.2,1)`;
  coin.style.transform = `rotateY(${rotationAcc}deg)`;
  coin.setAttribute("aria-label", `Coin flipping...`);

  // cheat badge (if used)
  if (tailsCheat) flashCheatBadge("");
  else if (headsCheat || cheat) flashCheatBadge("");

  // finish animation
  setTimeout(() => {
    coin.setAttribute("aria-label", `Coin showing ${result}`);
    resultText.textContent = result.charAt(0).toUpperCase() + result.slice(1);

    // note below result
    if (tailsCheat || headsCheat || cheat) {
      const note = document.createElement("div");
      note.className = "note";
      note.textContent = "";
      note.style.fontSize = "12px";
      note.style.color = "#5f6368";
      resultText.appendChild(note);
    }

    // RESET TRICKS
    resetCheats();

    flipBtn.disabled = false;
    flipBtn.textContent = "Flip again";
    flipBtn.setAttribute("aria-pressed", "false");
    coin.style.transition = "";
  }, DURATION + 30);
});

// -------------------------------------------------------
// CHEAT BADGE
// -------------------------------------------------------
function flashCheatBadge(text = "") {
  cheatBadge.textContent = text;
  cheatBadge.style.opacity = "1";
  setTimeout(() => {
    cheatBadge.style.opacity = "0";
  }, 900);
}

// -------------------------------------------------------
// OPTIONAL IMAGE LOADING
// -------------------------------------------------------
(function tryLoadImages() {
  const frontUrl = "coin-front.png";
  const backUrl = "coin-back.png";

  const img = new Image();
  img.onload = () => {
    const front = coin.querySelector(".face.front");
    front.innerHTML = "";
    const i = document.createElement("img");
    i.src = frontUrl;
    i.alt = "Heads";
    i.width = 160;
    i.height = 160;
    i.style.width = "100%";
    i.style.height = "100%";
    i.style.borderRadius = "50%";
    front.appendChild(i);

    const img2 = new Image();
    img2.onload = () => {
      const back = coin.querySelector(".face.back");
      back.innerHTML = "";
      const j = document.createElement("img");
      j.src = backUrl;
      j.alt = "Tails";
      j.width = 160;
      j.height = 160;
      j.style.width = "100%";
      j.style.height = "100%";
      j.style.borderRadius = "50%";
      back.appendChild(j);
    };
    img2.onerror = () => {};
    img2.src = backUrl;
  };
  img.onerror = () => {};
  img.src = frontUrl;
})();
